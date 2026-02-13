import { and, desc, eq, ilike, or, sql } from "drizzle-orm";
import {
  certificates,
  clubs,
  eventRegistrations,
  events,
  type CertificateResponse,
  type ClubResponse,
  type ClubsListResponse,
  type CreateClubRequest,
  type CreateEventRequest,
  type CreateRegistrationRequest,
  type EventResponse,
  type EventsListResponse,
  type RegistrationResponse,
  type TrendingQueryParams,
  type UpdateClubRequest,
  type UpdateEventRequest,
} from "@shared/schema";
import { db } from "./db";

export interface IStorage {
  // Clubs
  listClubs(): Promise<ClubsListResponse>;
  getClub(id: number): Promise<ClubResponse | undefined>;
  createClub(input: CreateClubRequest): Promise<ClubResponse>;
  updateClub(id: number, input: UpdateClubRequest): Promise<ClubResponse>;

  // Events
  listEvents(params?: TrendingQueryParams): Promise<EventsListResponse>;
  getEvent(id: number): Promise<EventResponse | undefined>;
  createEvent(input: CreateEventRequest): Promise<EventResponse>;
  updateEvent(id: number, input: UpdateEventRequest): Promise<EventResponse>;
  listTrendingEvents(params?: TrendingQueryParams): Promise<EventsListResponse>;

  // Registrations / QR loop
  registerForEvent(eventId: number, userId: string): Promise<RegistrationResponse>;
  getMyRegistration(eventId: number, userId: string): Promise<RegistrationResponse | undefined>;
  checkInByQrToken(
    eventId: number,
    qrToken: string,
    checkedInByUserId: string,
  ): Promise<RegistrationResponse>;
  listRegistrationsForEvent(eventId: number): Promise<RegistrationResponse[]>;

  // Certificates
  listCertificatesForEvent(eventId: number): Promise<CertificateResponse[]>;
  createCertificatesForEvent(eventId: number): Promise<number>;
}

function makeQrToken(eventId: number, userId: string): string {
  // Not a secret; used as a unique per-registration token.
  // Format helps debugging while still being unguessable-ish due to random.
  const rand = Math.random().toString(36).slice(2);
  return `evt_${eventId}_${userId}_${Date.now()}_${rand}`.slice(0, 255);
}

export class DatabaseStorage implements IStorage {
  async listClubs(): Promise<ClubsListResponse> {
    return await db.select().from(clubs).orderBy(desc(clubs.createdAt));
  }

  async getClub(id: number): Promise<ClubResponse | undefined> {
    const [club] = await db.select().from(clubs).where(eq(clubs.id, id));
    return club;
  }

  async createClub(input: CreateClubRequest): Promise<ClubResponse> {
    const [club] = await db.insert(clubs).values(input).returning();
    return club;
  }

  async updateClub(id: number, input: UpdateClubRequest): Promise<ClubResponse> {
    const [club] = await db
      .update(clubs)
      .set(input)
      .where(eq(clubs.id, id))
      .returning();
    return club;
  }

  async listEvents(params?: TrendingQueryParams): Promise<EventsListResponse> {
    const where = this.buildEventWhere(params);
    const query = db.select().from(events);
    const rows = where ? await query.where(where).orderBy(desc(events.startAt)) : await query.orderBy(desc(events.startAt));
    return rows;
  }

  async listTrendingEvents(params?: TrendingQueryParams): Promise<EventsListResponse> {
    const where = this.buildEventWhere(params);

    // Simple trending score for MVP:
    // score = registrations*3 + checkins*6 (higher weight to verified presence)
    const base = db
      .select({
        event: events,
        registrationsCount: sql<number>`count(${eventRegistrations.id})::int`.as(
          "registrations_count",
        ),
        checkInsCount: sql<number>`sum(case when ${eventRegistrations.checkInAt} is null then 0 else 1 end)::int`.as(
          "checkins_count",
        ),
      })
      .from(events)
      .leftJoin(
        eventRegistrations,
        eq(eventRegistrations.eventId, events.id),
      )
      .groupBy(events.id);

    const rows = where
      ? await base.where(where)
      : await base;

    return rows
      .map((r) => {
        const score = r.registrationsCount * 3 + r.checkInsCount * 6;
        return { ...r.event, _score: score } as any;
      })
      .sort((a, b) => (b._score ?? 0) - (a._score ?? 0));
  }

  private buildEventWhere(params?: TrendingQueryParams) {
    if (!params) return undefined;

    const clauses: any[] = [];

    if (params.clubId) {
      clauses.push(eq(events.clubId, params.clubId));
    }

    if (params.search) {
      clauses.push(
        or(
          ilike(events.title, `%${params.search}%`),
          ilike(events.description, `%${params.search}%`),
          ilike(events.location, `%${params.search}%`),
        ),
      );
    }

    if (params.windowHours) {
      clauses.push(
        sql`${events.createdAt} >= now() - (${params.windowHours} || ' hours')::interval`,
      );
    }

    if (clauses.length === 0) return undefined;
    return and(...clauses);
  }

  async getEvent(id: number): Promise<EventResponse | undefined> {
    const [event] = await db.select().from(events).where(eq(events.id, id));
    return event;
  }

  async createEvent(input: CreateEventRequest): Promise<EventResponse> {
    const [event] = await db.insert(events).values(input).returning();
    return event;
  }

  async updateEvent(id: number, input: UpdateEventRequest): Promise<EventResponse> {
    const [event] = await db
      .update(events)
      .set(input)
      .where(eq(events.id, id))
      .returning();
    return event;
  }

  async registerForEvent(
    eventId: number,
    userId: string,
  ): Promise<RegistrationResponse> {
    // First try to read existing registration
    const existing = await this.getMyRegistration(eventId, userId);
    if (existing) return existing;

    const qrToken = makeQrToken(eventId, userId);
    const [created] = await db
      .insert(eventRegistrations)
      .values({
        eventId,
        userId,
        qrToken,
      } satisfies CreateRegistrationRequest)
      .returning();
    return created;
  }

  async getMyRegistration(
    eventId: number,
    userId: string,
  ): Promise<RegistrationResponse | undefined> {
    const [reg] = await db
      .select()
      .from(eventRegistrations)
      .where(and(eq(eventRegistrations.eventId, eventId), eq(eventRegistrations.userId, userId)));
    return reg;
  }

  async checkInByQrToken(
    eventId: number,
    qrToken: string,
    checkedInByUserId: string,
  ): Promise<RegistrationResponse> {
    const [updated] = await db
      .update(eventRegistrations)
      .set({
        checkInAt: new Date(),
        checkedInByUserId,
        checkInMethod: "qr",
      })
      .where(
        and(
          eq(eventRegistrations.eventId, eventId),
          eq(eventRegistrations.qrToken, qrToken),
        ),
      )
      .returning();

    if (!updated) {
      throw Object.assign(new Error("Registration not found"), {
        status: 404,
      });
    }

    return updated;
  }

  async listRegistrationsForEvent(eventId: number): Promise<RegistrationResponse[]> {
    return await db
      .select()
      .from(eventRegistrations)
      .where(eq(eventRegistrations.eventId, eventId))
      .orderBy(desc(eventRegistrations.registeredAt));
  }

  async listCertificatesForEvent(eventId: number): Promise<CertificateResponse[]> {
    return await db
      .select()
      .from(certificates)
      .where(eq(certificates.eventId, eventId))
      .orderBy(desc(certificates.issuedAt));
  }

  async createCertificatesForEvent(eventId: number): Promise<number> {
    // Create certificates only for checked-in registrations.
    // Avoid duplicates with unique index (eventId,userId).
    const regs = await db
      .select()
      .from(eventRegistrations)
      .where(and(eq(eventRegistrations.eventId, eventId), sql`${eventRegistrations.checkInAt} is not null`));

    if (regs.length === 0) return 0;

    let createdCount = 0;
    for (const r of regs) {
      const [created] = await db
        .insert(certificates)
        .values({
          eventId,
          userId: r.userId,
          status: "generated",
          pdfUrl: null,
          metadata: null,
        } as any)
        .onConflictDoNothing()
        .returning();

      if (created) createdCount += 1;
    }

    return createdCount;
  }
}

export const storage = new DatabaseStorage();
