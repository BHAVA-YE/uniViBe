import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import type { InsertEventBadge, InsertUserBadge } from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useBadges() {
  return useQuery({
    queryKey: [api.badges.list.path],
    queryFn: async () => {
      const res = await fetch(api.badges.list.path, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      return parseWithLogging(api.badges.list.responses[200], await res.json(), "badges.list");
    },
  });
}

export function useCreateBadge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: InsertEventBadge) => {
      const validated = api.badges.create.input.parse(input);
      const res = await fetch(api.badges.create.path, {
        method: api.badges.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = api.badges.create.responses[400].parse(await res.json());
          throw new Error(`400: ${err.message}`);
        }
        if (res.status === 401) {
          const err = api.badges.create.responses[401].parse(await res.json());
          throw new Error(`401: ${err.message}`);
        }
        throw new Error(`${res.status}: ${await res.text()}`);
      }

      return parseWithLogging(api.badges.create.responses[201], await res.json(), "badges.create");
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: [api.badges.list.path] });
    },
  });
}

export function useAwardBadge() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: InsertUserBadge) => {
      const validated = api.badges.award.input.parse(input);
      const res = await fetch(api.badges.award.path, {
        method: api.badges.award.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = api.badges.award.responses[400].parse(await res.json());
          throw new Error(`400: ${err.message}`);
        }
        if (res.status === 401) {
          const err = api.badges.award.responses[401].parse(await res.json());
          throw new Error(`401: ${err.message}`);
        }
        throw new Error(`${res.status}: ${await res.text()}`);
      }

      return parseWithLogging(api.badges.award.responses[201], await res.json(), "badges.award");
    },
    onSuccess: async () => {
      // We don't have a "user badges" list endpoint in the manifest; invalidate core lists.
      await qc.invalidateQueries({ queryKey: [api.badges.list.path] });
    },
  });
}
