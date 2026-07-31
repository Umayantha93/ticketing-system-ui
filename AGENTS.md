<!-- BEGIN:nextjs-agent-rules -->
# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` before writing any code. Heed deprecation notices.
<!-- END:nextjs-agent-rules -->

# Agent guidance — BookKara UI

This is the **Next.js 16 / React 19** frontend for BookKara bus ticket booking. Backend: sibling `ticketing-system` (Laravel API).

## Before changing code

1. Read `README.md` and `docs/BOOKING-FLOW.md`.
2. Call the Laravel API **only** through `lib/api.ts` namespaces (`authApi`, `tripApi`, `bookingApi`, `ownerApi`, `adminApi`, `ticketApi`). Exception: contact form → `fetch('/api/contact')`.
3. Keep fee constants aligned with the API: `SERVICE_CHARGE_RATE = 0.20`, `OTHER_CHARGE_RATE = 0.06` in `lib/utils.ts`.
4. Domain types live in `types/index.ts` — extend there rather than scattering interfaces (ticket page currently has a local type; prefer consolidating when touching it).

## Conventions

- Most pages are `'use client'` with `useEffect` data loading — match that unless deliberately moving to RSC.
- Auth: `AuthContext` + `localStorage` keys `auth_token` / `auth_user`.
- Role redirects: admin → `/admin/dashboard`, bus_owner → `/owner/dashboard`, else home/`redirect`.
- Owner/admin route guards are layout client redirects — not Next middleware.
- Forms: react-hook-form + zod; toasts via `sonner`.
- Imports: `@/components/...`, `@/lib/...`, `@/types`, `@/context/...`.
- Styling: Tailwind + tokens in `app/globals.css`; use `cn()` from `lib/utils.ts`.

## Product quirks (do not “fix” casually)

- Payment card UI does **not** send card data to the API; booking creates a paid booking server-side.
- Confirmation screen may show a client-generated `TKT-…` reference; canonical reference is on `/ticket` from the API.
- Admin nav may link to `/admin/bookings` and `/admin/users` without pages yet — APIs exist on the backend.
- Dashboards may fall back to mock stats if the API fails — preserve graceful degradation unless asked to remove it.

## Docs map

| File | Contents |
|------|----------|
| `docs/ARCHITECTURE.md` | App structure, auth, API client |
| `docs/BOOKING-FLOW.md` | Passenger booking UX |
| `docs/DESIGN.md` | Tokens, fonts, brand |
| `.cursor/rules/` | Cursor rules for this package |
