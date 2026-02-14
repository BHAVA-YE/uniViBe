import { z } from "zod";
import {
  insertClubSchema,
  insertEventSchema,
  insertEventBadgeSchema,
  insertEventRegistrationSchema,
  insertUserBadgeSchema,
} from "./schema";

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  unauthorized: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

const trendingQuerySchema = z
  .object({
    windowHours: z.coerce.number().int().min(1).max(168).optional(),
    clubId: z.coerce.number().int().min(1).optional(),
    search: z.string().min(1).optional(),
  })
  .optional();

export const api = {
  me: {
    get: {
      method: "GET" as const,
      path: "/api/me" as const,
      responses: {
        200: z
          .object({
            id: z.string(),
            email: z.string().nullable().optional(),
            firstName: z.string().nullable().optional(),
            lastName: z.string().nullable().optional(),
            profileImageUrl: z.string().nullable().optional(),
          })
          .nullable(),
      },
    },
  },
  clubs: {
    list: {
      method: "GET" as const,
      path: "/api/clubs" as const,
      responses: {
        200: z.array(
          z.object({
            id: z.number(),
            name: z.string(),
            description: z.string(),
            category: z.string(),
            logoUrl: z.string().nullable().optional(),
            createdAt: z.any(),
          }),
        ),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/clubs" as const,
      input: insertClubSchema.extend({
        name: z.string().min(2),
      }),
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/clubs/:id" as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/clubs/:id" as const,
      input: insertClubSchema.partial(),
      responses: {
        200: z.any(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  events: {
    trending: {
      method: "GET" as const,
      path: "/api/events/trending" as const,
      input: trendingQuerySchema,
      responses: {
        200: z.array(z.any()),
      },
    },
    list: {
      method: "GET" as const,
      path: "/api/events" as const,
      input: trendingQuerySchema,
      responses: {
        200: z.array(z.any()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/events" as const,
      input: insertEventSchema.extend({
        title: z.string().min(3),
        startAt: z.coerce.date(),
        endAt: z.coerce.date(),
        clubId: z.coerce.number().int().min(1),
      }),
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/events/:id" as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/events/:id" as const,
      input: insertEventSchema.partial(),
      responses: {
        200: z.any(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    register: {
      method: "POST" as const,
      path: "/api/events/:id/register" as const,
      input: z.object({}).optional(),
      responses: {
        201: z.any(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    myQr: {
      method: "GET" as const,
      path: "/api/events/:id/my-qr" as const,
      responses: {
        200: z.object({
          qrToken: z.string(),
        }),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    checkIn: {
      method: "POST" as const,
      path: "/api/events/:id/check-in" as const,
      input: z.object({ qrToken: z.string().min(10) }),
      responses: {
        200: z.any(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    certificates: {
      listForEvent: {
        method: "GET" as const,
        path: "/api/events/:id/certificates" as const,
        responses: {
          200: z.array(z.any()),
          401: errorSchemas.unauthorized,
          404: errorSchemas.notFound,
        },
      },
      generate: {
        method: "POST" as const,
        path: "/api/events/:id/certificates/generate" as const,
        input: z.object({}).optional(),
        responses: {
          202: z.object({ queued: z.boolean() }),
          401: errorSchemas.unauthorized,
          404: errorSchemas.notFound,
        },
      },
    },
  },
  badges: {
    list: {
      method: "GET" as const,
      path: "/api/badges" as const,
      responses: {
        200: z.array(z.any()),
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/badges" as const,
      input: insertEventBadgeSchema.extend({
        code: z.string().min(2),
        name: z.string().min(2),
      }),
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
    award: {
      method: "POST" as const,
      path: "/api/badges/award" as const,
      input: insertUserBadgeSchema.extend({
        userId: z.string().min(1),
        badgeId: z.coerce.number().int().min(1),
      }),
      responses: {
        201: z.any(),
        400: errorSchemas.validation,
        401: errorSchemas.unauthorized,
      },
    },
  },
  registrations: {
    listForEvent: {
      method: "GET" as const,
      path: "/api/events/:id/registrations" as const,
      responses: {
        200: z.array(z.any()),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
  },
  cgpa: {
    calculator: {
      method: "GET" as const,
      path: "/cgpa-calculator" as const, // Frontend route
      responses: {
        200: z.any(),
      },
    },
  },
};

export function buildUrl(
  path: string,
  params?: Record<string, string | number>,
): string {
  let url = path;
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      url = url.replace(`:${key}`, String(value));
    }
  }
  return url;
}

export type TrendingQuery = z.infer<typeof trendingQuerySchema>;
export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;
export type UnauthorizedError = z.infer<typeof errorSchemas.unauthorized>;
export type InternalError = z.infer<typeof errorSchemas.internal>;
