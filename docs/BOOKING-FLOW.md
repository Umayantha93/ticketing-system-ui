# Passenger booking flow (PayHere)

## Steps

```
Home SearchForm
      │
      ▼
/trips?origin&destination&date
      │
      ▼
/trips/[id]  seat map + onboarding
      │  Proceed to Pay
      ▼
PayHereCheckout
      │  POST /api/bookings → reserved seats + checkout hash
      │  HTML form POST → PayHere sandbox/live
      ▼
PayHere gateway (card / wallet)
      │
      ├─ notify_url (Laravel) → confirm paid + emails
      ├─ /payment/return?order_id=… → poll until paid
      └─ /payment/cancel?order_id=… → release reservation
```

## Pricing

Defined in `lib/utils.ts` (must match API):

- Service 20% + other 6% → customer total **base × 1.26**
- Currency: LKR

## Seat rules

- Layouts: `1x2`, `2x2`, `1x3`, `2x3`
- Max selectable: **70%** of capacity (UI)
- During checkout seats are **reserved**; after PayHere success they become **booked**

## Notes

- Card data is entered on PayHere — not in BookKara UI.
- Confirmation uses API `ticket_reference` on the return page.
- Local IPN requires a public tunnel for `PAYHERE_NOTIFY_URL` (see backend `docs/PAYHERE.md`).
