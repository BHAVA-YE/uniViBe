import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type TrendingQuery } from "@shared/routes";
import type { CreateEventRequest, UpdateEventRequest, CheckInRequest } from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

function toQueryString(q?: TrendingQuery) {
  if (!q) return "";
  const params = new URLSearchParams();
  if (q.windowHours !== undefined) params.set("windowHours", String(q.windowHours));
  if (q.clubId !== undefined) params.set("clubId", String(q.clubId));
  if (q.search) params.set("search", q.search);
  const s = params.toString();
  return s ? `?${s}` : "";
}

export function useTrendingEvents(query?: TrendingQuery) {
  return useQuery({
    queryKey: [api.events.trending.path, query ?? {}],
    queryFn: async () => {
      const validated = api.events.trending.input.parse(query);
      const url = `${api.events.trending.path}${toQueryString(validated)}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return parseWithLogging(api.events.trending.responses[200], await res.json(), "events.trending");
    },
  });
}

export function useEvents(query?: TrendingQuery) {
  return useQuery({
    queryKey: [api.events.list.path, query ?? {}],
    queryFn: async () => {
      const validated = api.events.list.input.parse(query);
      const url = `${api.events.list.path}${toQueryString(validated)}`;
      const res = await fetch(url, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return parseWithLogging(api.events.list.responses[200], await res.json(), "events.list");
    },
  });
}

export function useEvent(id: number) {
  return useQuery({
    queryKey: [api.events.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.events.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return parseWithLogging(api.events.get.responses[200], await res.json(), "events.get");
    },
  });
}

export function useCreateEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateEventRequest) => {
      const validated = api.events.create.input.parse(input);
      const res = await fetch(api.events.create.path, {
        method: api.events.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = api.events.create.responses[400].parse(await res.json());
          throw new Error(`400: ${err.message}`);
        }
        if (res.status === 401) {
          const err = api.events.create.responses[401].parse(await res.json());
          throw new Error(`401: ${err.message}`);
        }
        throw new Error(`${res.status}: ${await res.text()}`);
      }

      return parseWithLogging(api.events.create.responses[201], await res.json(), "events.create");
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: [api.events.list.path] });
      await qc.invalidateQueries({ queryKey: [api.events.trending.path] });
    },
  });
}

export function useUpdateEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: UpdateEventRequest }) => {
      const validated = api.events.update.input.parse(updates);
      const url = buildUrl(api.events.update.path, { id });
      const res = await fetch(url, {
        method: api.events.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = api.events.update.responses[400].parse(await res.json());
          throw new Error(`400: ${err.message}`);
        }
        if (res.status === 401) {
          const err = api.events.update.responses[401].parse(await res.json());
          throw new Error(`401: ${err.message}`);
        }
        if (res.status === 404) {
          const err = api.events.update.responses[404].parse(await res.json());
          throw new Error(`404: ${err.message}`);
        }
        throw new Error(`${res.status}: ${await res.text()}`);
      }

      return parseWithLogging(api.events.update.responses[200], await res.json(), "events.update");
    },
    onSuccess: async (_data, vars) => {
      await qc.invalidateQueries({ queryKey: [api.events.list.path] });
      await qc.invalidateQueries({ queryKey: [api.events.trending.path] });
      await qc.invalidateQueries({ queryKey: [api.events.get.path, vars.id] });
    },
  });
}

export function useRegisterForEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: number) => {
      const url = buildUrl(api.events.register.path, { id: eventId });
      const res = await fetch(url, {
        method: api.events.register.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 401) {
          const err = api.events.register.responses[401].parse(await res.json());
          throw new Error(`401: ${err.message}`);
        }
        if (res.status === 404) {
          const err = api.events.register.responses[404].parse(await res.json());
          throw new Error(`404: ${err.message}`);
        }
        throw new Error(`${res.status}: ${await res.text()}`);
      }

      return parseWithLogging(api.events.register.responses[201], await res.json(), "events.register");
    },
    onSuccess: async (_data, eventId) => {
      await qc.invalidateQueries({ queryKey: [api.events.get.path, eventId] });
      await qc.invalidateQueries({ queryKey: [api.events.myQr.path, eventId] });
      await qc.invalidateQueries({ queryKey: [api.registrations.listForEvent.path, eventId] });
    },
  });
}

export function useMyQr(eventId: number) {
  return useQuery({
    queryKey: [api.events.myQr.path, eventId],
    queryFn: async () => {
      const url = buildUrl(api.events.myQr.path, { id: eventId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) {
        if (res.status === 401) {
          const err = api.events.myQr.responses[401].parse(await res.json());
          throw new Error(`401: ${err.message}`);
        }
        throw new Error(`${res.status}: ${await res.text()}`);
      }
      return parseWithLogging(api.events.myQr.responses[200], await res.json(), "events.myQr");
    },
  });
}

export function useCheckIn() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ eventId, payload }: { eventId: number; payload: CheckInRequest }) => {
      const validated = api.events.checkIn.input.parse(payload);
      const url = buildUrl(api.events.checkIn.path, { id: eventId });
      const res = await fetch(url, {
        method: api.events.checkIn.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = api.events.checkIn.responses[400].parse(await res.json());
          throw new Error(`400: ${err.message}`);
        }
        if (res.status === 401) {
          const err = api.events.checkIn.responses[401].parse(await res.json());
          throw new Error(`401: ${err.message}`);
        }
        if (res.status === 404) {
          const err = api.events.checkIn.responses[404].parse(await res.json());
          throw new Error(`404: ${err.message}`);
        }
        throw new Error(`${res.status}: ${await res.text()}`);
      }

      return parseWithLogging(api.events.checkIn.responses[200], await res.json(), "events.checkIn");
    },
    onSuccess: async (_data, vars) => {
      await qc.invalidateQueries({ queryKey: [api.registrations.listForEvent.path, vars.eventId] });
      await qc.invalidateQueries({ queryKey: [api.events.certificates.listForEvent.path, vars.eventId] });
    },
  });
}

export function useEventRegistrations(eventId: number) {
  return useQuery({
    queryKey: [api.registrations.listForEvent.path, eventId],
    queryFn: async () => {
      const url = buildUrl(api.registrations.listForEvent.path, { id: eventId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) {
        if (res.status === 401) throw new Error(`401: ${(await res.text()) || "Unauthorized"}`);
        throw new Error(`${res.status}: ${await res.text()}`);
      }
      return parseWithLogging(
        api.registrations.listForEvent.responses[200],
        await res.json(),
        "registrations.listForEvent",
      );
    },
  });
}

export function useEventCertificates(eventId: number) {
  return useQuery({
    queryKey: [api.events.certificates.listForEvent.path, eventId],
    queryFn: async () => {
      const url = buildUrl(api.events.certificates.listForEvent.path, { id: eventId });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) {
        if (res.status === 401) throw new Error(`401: ${(await res.text()) || "Unauthorized"}`);
        throw new Error(`${res.status}: ${await res.text()}`);
      }
      return parseWithLogging(
        api.events.certificates.listForEvent.responses[200],
        await res.json(),
        "events.certificates.listForEvent",
      );
    },
  });
}

export function useGenerateCertificates() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (eventId: number) => {
      const url = buildUrl(api.events.certificates.generate.path, { id: eventId });
      const res = await fetch(url, {
        method: api.events.certificates.generate.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 401) {
          const err = api.events.certificates.generate.responses[401].parse(await res.json());
          throw new Error(`401: ${err.message}`);
        }
        if (res.status === 404) {
          const err = api.events.certificates.generate.responses[404].parse(await res.json());
          throw new Error(`404: ${err.message}`);
        }
        throw new Error(`${res.status}: ${await res.text()}`);
      }

      return parseWithLogging(
        api.events.certificates.generate.responses[202],
        await res.json(),
        "events.certificates.generate",
      );
    },
    onSuccess: async (_data, eventId) => {
      await qc.invalidateQueries({ queryKey: [api.events.certificates.listForEvent.path, eventId] });
    },
  });
}
