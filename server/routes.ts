import type { Express } from "express";
import type { Server } from "http";
import { z } from "zod";
import { api } from "@shared/routes";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { storage } from "./storage";

function getUserId(req: any): string {
  return req.user?.claims?.sub;
}

async function seedDatabase() {
  const existingClubs = await storage.listClubs();
  if (existingClubs.length > 0) return;

  const techClub = await storage.createClub({
    name: "UniViBe Tech Society",
    description:
      "Hands-on workshops, hack nights, and speaker sessions for builders across campus.",
    category: "Technology",
    logoUrl: null,
  });

  const artsClub = await storage.createClub({
    name: "Canvas Collective",
    description:
      "Art jams, exhibitions, and creative meetups for designers, painters, and makers.",
    category: "Arts",
    logoUrl: null,
  });

  const sportsClub = await storage.createClub({
    name: "Pulse Sports Club",
    description:
      "Weekly games, fitness challenges, and inter-department tournaments.",
    category: "Sports",
    logoUrl: null,
  });

  const now = new Date();
  const inHours = (h: number) => new Date(now.getTime() + h * 60 * 60 * 1000);

  await storage.createEvent({
    clubId: techClub.id,
    title: "Build Night: QR Attendance Mini-Project",
    description:
      "A fast-paced build session: generate QR tokens, scan, and verify attendance. Bring your laptop.",
    location: "Main Library - Lab 2",
    bannerUrl: null,
    startAt: inHours(48),
    endAt: inHours(50),
    capacity: 120,
    isPublic: true,
    status: "published",
    createdByUserId: null,
  });

  await storage.createEvent({
    clubId: artsClub.id,
    title: "Poster Remix Jam",
    description:
      "Turn boring posters into high-engagement designs. Learn layout, typography, and social proof tactics.",
    location: "Design Studio - Hall B",
    bannerUrl: null,
    startAt: inHours(72),
    endAt: inHours(74),
    capacity: 60,
    isPublic: true,
    status: "published",
    createdByUserId: null,
  });

  await storage.createEvent({
    clubId: sportsClub.id,
    title: "Inter-Department Futsal Tryouts",
    description:
      "Fast tryouts and team selection. Verified attendance earns a participation badge.",
    location: "Sports Complex - Court 1",
    bannerUrl: null,
    startAt: inHours(24),
    endAt: inHours(26),
    capacity: 200,
    isPublic: true,
    status: "published",
    createdByUserId: null,
  });
}

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  // Seed once on startup (safe, idempotent)
  await seedDatabase();

  app.get(api.me.get.path, async (req, res) => {
    if (!req.isAuthenticated?.() || !req.user) {
      return res.json(null);
    }
    const claims = (req.user as any).claims;
    return res.json({
      id: claims?.sub,
      email: claims?.email ?? null,
      firstName: claims?.first_name ?? null,
      lastName: claims?.last_name ?? null,
      profileImageUrl: claims?.profile_image_url ?? null,
    });
  });

  // Clubs
  app.get(api.clubs.list.path, async (_req, res) => {
    const rows = await storage.listClubs();
    res.json(rows);
  });

  app.post(api.clubs.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.clubs.create.input.parse(req.body);
      const created = await storage.createClub(input);
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid input",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  app.get(api.clubs.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const club = await storage.getClub(id);
    if (!club) return res.status(404).json({ message: "Club not found" });
    res.json(club);
  });

  app.put(api.clubs.update.path, isAuthenticated, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.clubs.update.input.parse(req.body);
      const club = await storage.getClub(id);
      if (!club) return res.status(404).json({ message: "Club not found" });
      const updated = await storage.updateClub(id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid input",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  // Events
  app.get(api.events.list.path, async (req, res) => {
    const params = api.events.list.input?.parse(req.query);
    const rows = await storage.listEvents(params ?? undefined);
    res.json(rows);
  });

  app.get(api.events.trending.path, async (req, res) => {
    const params = api.events.trending.input?.parse(req.query);
    const rows = await storage.listTrendingEvents(params ?? undefined);
    res.json(rows);
  });

  app.post(api.events.create.path, isAuthenticated, async (req: any, res) => {
    try {
      const input = api.events.create.input.parse(req.body);
      const userId = getUserId(req);
      const created = await storage.createEvent({
        ...input,
        createdByUserId: userId,
      });
      res.status(201).json(created);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid input",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  app.get(api.events.get.path, async (req, res) => {
    const id = Number(req.params.id);
    const event = await storage.getEvent(id);
    if (!event) return res.status(404).json({ message: "Event not found" });
    res.json(event);
  });

  app.put(api.events.update.path, isAuthenticated, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.events.update.input.parse(req.body);
      const event = await storage.getEvent(id);
      if (!event) return res.status(404).json({ message: "Event not found" });
      const updated = await storage.updateEvent(id, input);
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid input",
          field: err.errors[0]?.path?.join("."),
        });
      }
      throw err;
    }
  });

  // Registration + QR token
  app.post(api.events.register.path, isAuthenticated, async (req: any, res) => {
    const eventId = Number(req.params.id);
    const event = await storage.getEvent(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const userId = getUserId(req);
    const registration = await storage.registerForEvent(eventId, userId);
    res.status(201).json(registration);
  });

  app.get(api.events.myQr.path, isAuthenticated, async (req: any, res) => {
    const eventId = Number(req.params.id);
    const event = await storage.getEvent(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const userId = getUserId(req);
    const reg = await storage.getMyRegistration(eventId, userId);
    if (!reg) return res.status(404).json({ message: "Not registered" });

    res.json({ qrToken: reg.qrToken });
  });

  // Organizer check-in (MVP: token entry)
  app.post(api.events.checkIn.path, isAuthenticated, async (req: any, res) => {
    try {
      const eventId = Number(req.params.id);
      const event = await storage.getEvent(eventId);
      if (!event) return res.status(404).json({ message: "Event not found" });

      const input = api.events.checkIn.input.parse(req.body);
      const checkerId = getUserId(req);
      const updated = await storage.checkInByQrToken(
        eventId,
        input.qrToken,
        checkerId,
      );
      res.json(updated);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0]?.message ?? "Invalid input",
          field: err.errors[0]?.path?.join("."),
        });
      }
      if (err instanceof Error && (err as any).status === 404) {
        return res.status(404).json({ message: "Registration not found" });
      }
      throw err;
    }
  });

  app.get(api.registrations.listForEvent.path, isAuthenticated, async (req, res) => {
    const eventId = Number(req.params.id);
    const event = await storage.getEvent(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const regs = await storage.listRegistrationsForEvent(eventId);
    res.json(regs);
  });

  // Certificates (MVP: generate rows; PDF/email later)
  app.get(api.events.certificates.listForEvent.path, isAuthenticated, async (req, res) => {
    const eventId = Number(req.params.id);
    const event = await storage.getEvent(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    const items = await storage.listCertificatesForEvent(eventId);
    res.json(items);
  });

  app.post(api.events.certificates.generate.path, isAuthenticated, async (req, res) => {
    const eventId = Number(req.params.id);
    const event = await storage.getEvent(eventId);
    if (!event) return res.status(404).json({ message: "Event not found" });

    await storage.createCertificatesForEvent(eventId);
    res.status(202).json({ queued: true });
  });

  return httpServer;
}
