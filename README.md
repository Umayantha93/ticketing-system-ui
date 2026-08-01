# BookKara UI (`ticketing-system-ui`)

Next.js frontend for **BookKara** / **Bookකරා** — Sri Lanka bus ticket booking. Talks to the Laravel API in sibling package `ticketing-system`.

## Stack

| Layer | Choice |
|--------|--------|
| Framework | Next.js 16 (App Router) |
| UI | React 19 + TypeScript |
| Styling | Tailwind CSS v4 + CSS design tokens |
| HTTP | Axios (`lib/api.ts`) |
| Forms | react-hook-form + zod |
| Auth UI | localStorage token + optional Google OAuth |
| Charts | recharts (owner/admin dashboards) |

## Roles & surfaces

| Role | Routes |
|------|--------|
| Passenger | `/`, `/trips`, `/trips/[id]`, `/my-bookings`, `/ticket`, `/contact` |
| Bus owner | `/owner/*` (dashboard, bookings, buses, schedules) |
| Admin | `/admin/*` (dashboard, ledger, owners, buses) |

Guards are **client-side** in owner/admin layouts (no `middleware.ts`).

## Booking UX

1. Search on home → `/trips?origin&destination&date`
2. Open trip → seat map + onboarding location
3. Proceed to pay → **PayHere Checkout** (server hash; redirect IPG)
4. PayHere success → `/payment/return` polls status → ticket / my bookings

Customer online price = base × **1.26** (20% + 6%). Max selectable seats = **70%** of capacity.

## Quick start

```bash
cp .env.example .env.local
# Set NEXT_PUBLIC_API_URL=http://localhost:8000/api
# Optional: NEXT_PUBLIC_GOOGLE_CLIENT_ID, SMTP_* for contact form
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Ensure the Laravel API is running and migrated/seeded.

### Scripts

```bash
npm run dev
npm run build
npm run lint
```

## Project layout

```
app/                 App Router pages + /api/contact
components/          booking, trips, dashboard, layout, ui
context/             AuthContext
lib/api.ts           Axios client (all Laravel calls)
lib/utils.ts         Pricing, seats, cn(), formatting
types/index.ts       Domain TypeScript models
docs/                Architecture, booking flow, design
```

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Booking flow](docs/BOOKING-FLOW.md)
- [Design tokens](docs/DESIGN.md)
- [AGENTS.md](AGENTS.md) — AI agent guidance (includes Next.js 16 notes)

## Contact form

`POST /api/contact` (Next route) uses nodemailer. Configure:

- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`
- `CONTACT_RECEIVER_EMAIL`
