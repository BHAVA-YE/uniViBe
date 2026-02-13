## Packages
qrcode.react | Render QR codes for attendee check-in tokens
react-hook-form | Production-grade forms with validation + UX
@hookform/resolvers | Zod resolver integration for react-hook-form

## Notes
Auth: Use existing Replit Auth hook at client/src/hooks/use-auth.ts; redirect to /api/login on 401 using client/src/lib/auth-utils.ts
Images: Event banners use event.bannerUrl when present; otherwise show a styled placeholder (no stock photos)
API: Use route manifest in @shared/routes (api + buildUrl) and validate via Zod safeParse with console.error on failures
Routing: Logged-out marketing landing page at /; logged-in dashboard also at / (gate by useAuth)
