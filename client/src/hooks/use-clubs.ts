import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { CreateClubRequest, UpdateClubRequest } from "@shared/schema";
import { z } from "zod";

function parseWithLogging<T>(schema: z.ZodSchema<T>, data: unknown, label: string): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    console.error(`[Zod] ${label} validation failed:`, result.error.format());
    throw result.error;
  }
  return result.data;
}

export function useClubs() {
  return useQuery({
    queryKey: [api.clubs.list.path],
    queryFn: async () => {
      const res = await fetch(api.clubs.list.path, { credentials: "include" });
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      const json = await res.json();
      return parseWithLogging(api.clubs.list.responses[200], json, "clubs.list");
    },
  });
}

export function useClub(id: number) {
  return useQuery({
    queryKey: [api.clubs.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.clubs.get.path, { id });
      const res = await fetch(url, { credentials: "include" });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`${res.status}: ${await res.text()}`);
      const json = await res.json();
      return parseWithLogging(api.clubs.get.responses[200], json, "clubs.get");
    },
  });
}

export function useCreateClub() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (input: CreateClubRequest) => {
      const validated = api.clubs.create.input.parse(input);
      const res = await fetch(api.clubs.create.path, {
        method: api.clubs.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = api.clubs.create.responses[400].parse(await res.json());
          throw new Error(`400: ${err.message}`);
        }
        if (res.status === 401) {
          const err = api.clubs.create.responses[401].parse(await res.json());
          throw new Error(`401: ${err.message}`);
        }
        throw new Error(`${res.status}: ${await res.text()}`);
      }

      return parseWithLogging(api.clubs.create.responses[201], await res.json(), "clubs.create");
    },
    onSuccess: async () => {
      await qc.invalidateQueries({ queryKey: [api.clubs.list.path] });
    },
  });
}

export function useUpdateClub() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, updates }: { id: number; updates: UpdateClubRequest }) => {
      const validated = api.clubs.update.input.parse(updates);
      const url = buildUrl(api.clubs.update.path, { id });
      const res = await fetch(url, {
        method: api.clubs.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 400) {
          const err = api.clubs.update.responses[400].parse(await res.json());
          throw new Error(`400: ${err.message}`);
        }
        if (res.status === 401) {
          const err = api.clubs.update.responses[401].parse(await res.json());
          throw new Error(`401: ${err.message}`);
        }
        if (res.status === 404) {
          const err = api.clubs.update.responses[404].parse(await res.json());
          throw new Error(`404: ${err.message}`);
        }
        throw new Error(`${res.status}: ${await res.text()}`);
      }

      return parseWithLogging(api.clubs.update.responses[200], await res.json(), "clubs.update");
    },
    onSuccess: async (_data, vars) => {
      await qc.invalidateQueries({ queryKey: [api.clubs.list.path] });
      await qc.invalidateQueries({ queryKey: [api.clubs.get.path, vars.id] });
    },
  });
}
