# UniViBe - Campus Event & Club Engagement Platform

## Overview

UniViBe is a full-stack campus engagement platform where university students discover trending events, join clubs, register for events via QR codes, check in at the door, and earn badges/certificates. The app features a dark, energetic UI with a "vibe meter" gamification layer that ranks clubs and events by momentum.

Key features:
- **Club management**: Create, edit, and browse campus clubs by category
- **Event lifecycle**: Create events under clubs, publish/draft/cancel, set capacity
- **QR-based attendance**: Students register → get a unique QR token → organizers scan to check in
- **Certificates**: Auto-generate attendance certificates for checked-in attendees
- **Badges**: Create and award badges to students for event participation
- **Leaderboard**: Clubs ranked by engagement heuristics (event count, published status)
- **Trending feed**: Time-windowed event discovery with search/filter
- **CGPA Calculator**: Standalone student utility tool

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend
- **Framework**: React 18 with TypeScript, bundled by Vite
- **Routing**: Wouter (lightweight client-side router, not React Router)
- **State/Data**: TanStack React Query for server state; no global state manager
- **Forms**: react-hook-form with Zod resolvers for validation
- **UI Components**: shadcn/ui (new-york style) built on Radix UI primitives, styled with Tailwind CSS
- **Design System**: Dark-first theme using CSS variables (ink background, neon-cyan primary, acid-lime accent). Fonts: Fraunces (display) + Manrope (body). Custom utility classes prefixed `uvb-` (e.g., `uvb-card`, `uvb-grain`, `uvb-gradient-text`, `uvb-aurora`)
- **QR Codes**: qrcode.react for rendering attendee check-in tokens
- **Path aliases**: `@/` maps to `client/src/`, `@shared/` maps to `shared/`

### Backend
- **Runtime**: Node.js with Express, written in TypeScript (tsx for dev, esbuild for production)
- **API Design**: RESTful JSON API under `/api/*`. Route definitions live in `shared/routes.ts` with Zod schemas for request/response validation. A `buildUrl` helper handles parameterized paths.
- **Authentication**: Replit OpenID Connect (OIDC) auth via passport + express-session. Sessions stored in PostgreSQL via `connect-pg-simple`. Auth middleware at `server/replit_integrations/auth/`. The client redirects to `/api/login` on 401.
- **Storage layer**: `server/storage.ts` defines an `IStorage` interface with methods for clubs, events, registrations, check-ins, and certificates. Implementation uses Drizzle ORM queries.
- **Database seeding**: `seedDatabase()` in routes.ts creates sample clubs and events if the database is empty.

### Shared Code (`shared/`)
- **Schema** (`shared/schema.ts`): Drizzle ORM table definitions for PostgreSQL — `users`, `sessions`, `clubs`, `club_members`, `events`, `event_registrations`, `certificates`, plus badge tables. Uses `pgEnum` for user roles and event statuses. Insert schemas generated via `drizzle-zod`.
- **Routes** (`shared/routes.ts`): Typed API route manifest with method, path, input schema, and response schemas per endpoint. Both client and server import from here for type-safe API contracts.
- **Auth models** (`shared/models/auth.ts`): User and session table definitions required by Replit Auth.

### Database
- **Engine**: PostgreSQL (required, connected via `DATABASE_URL` env var)
- **ORM**: Drizzle ORM with `drizzle-kit` for migrations/push
- **Schema push**: `npm run db:push` (uses `drizzle-kit push`)
- **Connection**: `pg.Pool` in `server/db.ts`

### Build & Dev
- **Dev**: `npm run dev` — runs tsx with Vite dev server middleware (HMR on `/vite-hmr`)
- **Build**: `npm run build` — Vite builds client to `dist/public`, esbuild bundles server to `dist/index.cjs`
- **Production**: `npm start` — serves static files from `dist/public`, runs Express server
- **Type check**: `npm run check`

### Key Architectural Patterns
1. **Shared route manifest**: Both client hooks and server handlers reference `shared/routes.ts`, ensuring API contract consistency without codegen
2. **Zod everywhere**: Request validation on server, response validation on client (with `safeParse` + `console.error` on failures)
3. **Auth gate pattern**: Root route `/` shows Landing (logged out) or Dashboard (logged in). Protected routes use `<RequireAuth>` wrapper that redirects to `/api/login`
4. **Storage interface**: `IStorage` abstraction in `server/storage.ts` makes the data layer swappable (currently PostgreSQL via Drizzle)

## External Dependencies

- **PostgreSQL**: Primary database, required via `DATABASE_URL` environment variable
- **Replit Auth (OIDC)**: Authentication provider using OpenID Connect. Requires `ISSUER_URL`, `REPL_ID`, and `SESSION_SECRET` environment variables
- **Google Fonts**: Fraunces, Manrope, DM Sans, Fira Code, Geist Mono, Architects Daughter loaded via CDN
- **Replit Vite Plugins**: `@replit/vite-plugin-runtime-error-modal`, `@replit/vite-plugin-cartographer`, `@replit/vite-plugin-dev-banner` (dev-only)
- **No external APIs**: No third-party APIs (Stripe, OpenAI, etc.) are actively used in the current codebase despite being in the build allowlist