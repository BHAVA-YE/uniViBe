import { relations } from "drizzle-orm";
import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  serial,
  text,
  timestamp,
  uniqueIndex,
  varchar,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";
import { users } from "./models/auth";

export const userRoleEnum = pgEnum("user_role", ["student", "organizer", "admin"]);
export const eventStatusEnum = pgEnum("event_status", [
  "draft",
  "published",
  "cancelled",
  "completed",
]);

export const clubs = pgTable(
  "clubs",
  {
    id: serial("id").primaryKey(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    category: text("category").notNull().default("General"),
    logoUrl: text("logo_url"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("clubs_name_unique").on(t.name)],
);

export const clubMembers = pgTable(
  "club_members",
  {
    id: serial("id").primaryKey(),
    clubId: integer("club_id")
      .notNull()
      .references(() => clubs.id, { onDelete: "cascade" }),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    role: text("role").notNull().default("member"),
    joinedAt: timestamp("joined_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("club_members_unique").on(t.clubId, t.userId)],
);

export const events = pgTable(
  "events",
  {
    id: serial("id").primaryKey(),
    clubId: integer("club_id")
      .notNull()
      .references(() => clubs.id, { onDelete: "restrict" }),
    title: text("title").notNull(),
    description: text("description").notNull().default(""),
    location: text("location").notNull().default(""),
    bannerUrl: text("banner_url"),

    startAt: timestamp("start_at").notNull(),
    endAt: timestamp("end_at").notNull(),

    capacity: integer("capacity"),
    isPublic: boolean("is_public").notNull().default(true),

    status: eventStatusEnum("status").notNull().default("published"),

    createdByUserId: varchar("created_by_user_id")
      .references(() => users.id, { onDelete: "set null" }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("events_club_title_start_unique").on(t.clubId, t.title, t.startAt),
  ],
);

export const eventRegistrations = pgTable(
  "event_registrations",
  {
    id: serial("id").primaryKey(),
    eventId: integer("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    qrToken: varchar("qr_token").notNull(),
    registeredAt: timestamp("registered_at").notNull().defaultNow(),

    checkInAt: timestamp("check_in_at"),
    checkedInByUserId: varchar("checked_in_by_user_id").references(() => users.id, {
      onDelete: "set null",
    }),
    checkInMethod: text("check_in_method").notNull().default("qr"),
  },
  (t) => [
    uniqueIndex("event_registrations_event_user_unique").on(t.eventId, t.userId),
    uniqueIndex("event_registrations_qr_token_unique").on(t.qrToken),
  ],
);

export const certificates = pgTable(
  "certificates",
  {
    id: serial("id").primaryKey(),
    eventId: integer("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),

    status: text("status").notNull().default("generated"),
    pdfUrl: text("pdf_url"),

    issuedAt: timestamp("issued_at").notNull().defaultNow(),
    emailSentAt: timestamp("email_sent_at"),
    metadata: jsonb("metadata"),
  },
  (t) => [uniqueIndex("certificates_event_user_unique").on(t.eventId, t.userId)],
);

export const eventBadges = pgTable(
  "event_badges",
  {
    id: serial("id").primaryKey(),
    code: text("code").notNull(),
    name: text("name").notNull(),
    description: text("description").notNull().default(""),
    icon: text("icon").notNull().default("badge"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("event_badges_code_unique").on(t.code)],
);

export const userBadges = pgTable(
  "user_badges",
  {
    id: serial("id").primaryKey(),
    userId: varchar("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    badgeId: integer("badge_id")
      .notNull()
      .references(() => eventBadges.id, { onDelete: "cascade" }),
    eventId: integer("event_id").references(() => events.id, { onDelete: "set null" }),
    awardedAt: timestamp("awarded_at").notNull().defaultNow(),
  },
  (t) => [uniqueIndex("user_badges_user_badge_event_unique").on(t.userId, t.badgeId, t.eventId)],
);

// =========================
// Relations
// =========================

export const clubsRelations = relations(clubs, ({ many }) => ({
  events: many(events),
  members: many(clubMembers),
}));

export const clubMembersRelations = relations(clubMembers, ({ one }) => ({
  club: one(clubs, {
    fields: [clubMembers.clubId],
    references: [clubs.id],
  }),
  user: one(users, {
    fields: [clubMembers.userId],
    references: [users.id],
  }),
}));

export const eventsRelations = relations(events, ({ one, many }) => ({
  club: one(clubs, {
    fields: [events.clubId],
    references: [clubs.id],
  }),
  registrations: many(eventRegistrations),
  certificates: many(certificates),
}));

export const eventRegistrationsRelations = relations(eventRegistrations, ({ one }) => ({
  event: one(events, {
    fields: [eventRegistrations.eventId],
    references: [events.id],
  }),
  user: one(users, {
    fields: [eventRegistrations.userId],
    references: [users.id],
  }),
  checkedInBy: one(users, {
    fields: [eventRegistrations.checkedInByUserId],
    references: [users.id],
  }),
}));

export const certificatesRelations = relations(certificates, ({ one }) => ({
  event: one(events, {
    fields: [certificates.eventId],
    references: [events.id],
  }),
  user: one(users, {
    fields: [certificates.userId],
    references: [users.id],
  }),
}));

export const userBadgesRelations = relations(userBadges, ({ one }) => ({
  user: one(users, { fields: [userBadges.userId], references: [users.id] }),
  badge: one(eventBadges, { fields: [userBadges.badgeId], references: [eventBadges.id] }),
  event: one(events, { fields: [userBadges.eventId], references: [events.id] }),
}));

// =========================
// Insert schemas + types
// =========================

export const insertClubSchema = createInsertSchema(clubs).omit({
  id: true,
  createdAt: true,
});

export const insertEventSchema = createInsertSchema(events).omit({
  id: true,
  createdAt: true,
});

export const insertEventRegistrationSchema = createInsertSchema(eventRegistrations).omit({
  id: true,
  registeredAt: true,
  checkInAt: true,
});

export const insertCertificateSchema = createInsertSchema(certificates).omit({
  id: true,
  issuedAt: true,
  emailSentAt: true,
});

export const insertEventBadgeSchema = createInsertSchema(eventBadges).omit({
  id: true,
  createdAt: true,
});

export const insertUserBadgeSchema = createInsertSchema(userBadges).omit({
  id: true,
  awardedAt: true,
});

export type Club = typeof clubs.$inferSelect;
export type InsertClub = z.infer<typeof insertClubSchema>;

export type Event = typeof events.$inferSelect;
export type InsertEvent = z.infer<typeof insertEventSchema>;

export type EventRegistration = typeof eventRegistrations.$inferSelect;
export type InsertEventRegistration = z.infer<typeof insertEventRegistrationSchema>;

export type Certificate = typeof certificates.$inferSelect;
export type InsertCertificate = z.infer<typeof insertCertificateSchema>;

export type EventBadge = typeof eventBadges.$inferSelect;
export type InsertEventBadge = z.infer<typeof insertEventBadgeSchema>;

export type UserBadge = typeof userBadges.$inferSelect;
export type InsertUserBadge = z.infer<typeof insertUserBadgeSchema>;

// =========================
// Explicit API contract types
// =========================

export type ClubResponse = Club;
export type ClubsListResponse = Club[];

export type EventResponse = Event;
export type EventsListResponse = Event[];

export type CreateClubRequest = InsertClub;
export type UpdateClubRequest = Partial<InsertClub>;

export type CreateEventRequest = InsertEvent;
export type UpdateEventRequest = Partial<InsertEvent>;

export type CreateRegistrationRequest = InsertEventRegistration;
export type RegistrationResponse = EventRegistration;

export type CheckInRequest = { qrToken: string };

export type CreateCertificateRequest = Omit<InsertCertificate, "status" | "pdfUrl" | "metadata">;
export type CertificateResponse = Certificate;

export interface TrendingQueryParams {
  windowHours?: number;
  clubId?: number;
  search?: string;
}

export interface PaginatedResponse<T> {
  items: T[];
  nextCursor?: string;
  total?: number;
}
