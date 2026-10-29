# Data layer

Single access module: `lib/db.js` (domain reads/saves) on top of `lib/storage.js` (safe browser cache) and the local MySQL API. `lib/seed.js` supplies local demo records.

| Key | Store | Entity / contents |
|---|---|---|
| `sw_users_v1` | MySQL `sw_app_data` JSON row + local cache | User: id, name, email, phone, roles[], status, createdAt |
| `sw_cars_v1` | MySQL `sw_app_data` JSON row + local cache | Car: id, ownerId, make, model, year, transmission, seats, city, neighbourhood, latitude, longitude, pricePerDay, photos[], description, status, unavailableDates[], approvedAt, createdAt |
| `sw_bookings_v1` | MySQL `sw_app_data` JSON row + local cache | Booking: ids, dates, days, price snapshot (pricePerDay, subtotal, fee, total), paymentStatus, optional paymentRef, status, timestamps |
| `sw_reviews_v1` | MySQL `sw_app_data` JSON row + local cache | Review: bookingId, carId, renterId, ownerId, rating, comment, ownerReply |
| `sw_disputes_v1` | MySQL `sw_app_data` JSON row + local cache | Dispute: bookingId, openedBy, reason, description, status, replies[], resolutionNotes, resolvedBy |
| `sw_announcements_v1` | MySQL `sw_app_data` JSON row + local cache | Announcement: title, message, active, createdBy |
| `sw_session_v1` | sessionStorage | `{ userId, signedInAt, mode }` |
| `sw_checkout_draft_v1` | sessionStorage | `{ carId, startDate, endDate }` (prices are recomputed on submit) |

## Helpers
`readStorage`, `readList`, `writeStorage`, `removeStorage`, `initializeDemoData`, `synchronizeDatabase`, `resetDemoData`, `getCars/getBookings/getUsers/...`, `saveCar/saveBooking/...`, `isPubliclyVisible`, `useDb`.

See [`DATABASE.md`](DATABASE.md) for local MySQL credentials, schema setup, and connection verification.

## Rules
- IDs from `crypto.randomUUID()` with fallback; dates `YYYY-MM-DD`; timestamps ISO.
- Email unique; price snapshotted on booking; inclusive day count (pick-up and return day both count), max 30 days; service fee 10%.
- Overlap: two `confirmed`/`in_progress` bookings for one car cannot overlap; owner-blocked dates also block.
- One review per booking, only for `completed` trips by the renter.
- Only `approved` cars with a non-suspended owner appear publicly.

## Recovery
`readStorage` returns the fallback on missing/malformed JSON and records the key. `readList` also discards non-array values and records without a string `id`. A red banner lists unreadable keys and offers **Reset demo data**. `initializeDemoData` fills missing or empty collections with sample records. `writeStorage` returns `{ ok:false, error }` on quota/blocked storage and actions show it.
