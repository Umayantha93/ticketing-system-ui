# Passenger booking flow

## Steps

```
Home SearchForm
      │  destinations from tripApi.getLocations()
      ▼
/trips?origin&destination&date
      │  tripApi.search(...)
      ▼
TripCard → /trips/[id]
      │  tripApi.get(id) → seats
      │  pageState: 'select'
      │  SeatMap + onboarding location + BookingSummary
      ▼
Proceed to Pay (auth + passenger + onboarding required)
      │  pageState: 'payment'
      │  PaymentForm (zod card UI only — not sent to API)
      ▼
bookingApi.create({ trip_id, seat_ids, onboarding_location })
      │  pageState: 'confirmed'
      ▼
My Bookings → /ticket?id={bookingId}
               ticketApi.getTicket / resend
```

## Pricing display

Defined in `lib/utils.ts`:

- `SERVICE_CHARGE_RATE = 0.20`
- `OTHER_CHARGE_RATE = 0.06`
- Online total = base × (1 + 0.20 + 0.06) = **base × 1.26**
- Currency formatting: LKR / `si-LK` via `formatCurrency`

Must stay aligned with Laravel fee constants.

## Seat rules (UI)

- Layouts: `1x2`, `2x2`, `1x3`, `2x3` (+ last row seats from bus).
- Max selectable: `calculateMaxBookableSeats` → **70%** of total seats.
- Status colors via `SeatLegend` / `SeatMap`.

## What is not in the flow

- No separate passenger-details form (uses logged-in user).
- No real payment gateway — card form is a UX gate before `POST /bookings`.
- Confirmation may show a **client-generated** reference; use `/ticket` for API `ticket_reference`.
