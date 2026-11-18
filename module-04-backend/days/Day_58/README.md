# Acceptance

- [ ] `@IsTeleBirrNumber()` and the santim constraint provide actionable customer messages.
- [ ] Nested order lines validate with `@ValidateNested({ each: true })` and `@Type()`; failures identify `lines.0.dishId`.
- [ ] A documented cross-field payment rule is attached to `teleBirrPhone`.
- [ ] `AllExceptionsFilter` returns `statusCode`, `message`, `path`, `timestamp`, and `requestId` for every error.
- [ ] Unexpected errors return a generic `500` message without a stack trace.
- [ ] Order status transitions are service-owned and invalid transitions return `409`.
- [ ] Order creation checks existence, restaurant state, and dish relationship before calculating server-owned totals.
- [ ] `starter/bad-requests/run-all.sh` matches all twelve expected status codes.
- [ ] `docs/api-standard.md` documents the five-field error shape and order-creation rules.
