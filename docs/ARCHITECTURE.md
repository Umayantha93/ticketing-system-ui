# Architecture — BookKara UI

## System context

```
Browser
  │
  ├─ App Router pages (mostly client components)
  │     AuthContext (localStorage token + user)
  │
  ├─ lib/api.ts  ──Axios──►  Laravel /api  (NEXT_PUBLIC_API_URL)
  │
  └─ app/api/contact  ──SMTP──►  support inbox
```

## Directory roles

| Path | Responsibility |
|------|----------------|
| `app/` | Routes, root layout, globals, contact Route Handler |
| `components/booking` | Seat map, payment form, booking summary |
| `components/trips` | Search form, trip cards |
| `components/dashboard` | Stats, charts, bookings table |
| `components/layout` | Navbar, Footer, BrandLogo |
| `components/ui` | Button, Input, Card, Badge, modals |
| `context/AuthContext.tsx` | Login/register/Google/logout state |
| `lib/api.ts` | Single Axios client + API namespaces |
| `lib/utils.ts` | Pricing, seat helpers, `cn`, formatting |
| `types/index.ts` | Shared domain types |

## Auth flow

1. Login/register/Google → store `auth_token` + `auth_user` in `localStorage`.
2. Axios interceptor attaches Bearer token; on **401** clears session and redirects to `/login`.
3. Owner layout requires `role === 'bus_owner'`; admin layout requires `role === 'admin'`.
4. Checkout requires authenticated **passenger**.

No Next.js `middleware.ts` auth — do not assume server-side route protection exists.

## Data fetching pattern

Pages typically:

```tsx
'use client';
useEffect(() => {
  let active = true;
  (async () => {
    const data = await tripApi.search(...);
    if (active) setState(data);
  })();
  return () => { active = false; };
}, [deps]);
```

Prefer the same cancellation/`active` flag pattern when adding fetches.

## Env

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | Laravel API base (default `http://localhost:8000/api`) |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | Google button / provider |
| `SMTP_*` / `CONTACT_RECEIVER_EMAIL` | Contact form mail |
