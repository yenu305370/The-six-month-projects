# Future Work: Deliberate Scope Cuts

This is a focused capstone demo. The cuts below were choices about time, infrastructure, and truthful product behavior; they are not features accidentally left half-built. Each item names the evidence or prerequisite that would justify adding it.

## 1. Persistent production database — deferred before launch

**Cut:** Keep accounts and orders in local JSON files for the local, single-process demonstration.

**Judgment:** This keeps setup small and makes the order lifecycle easy to inspect. It does not provide transactions across instances, durable serverless storage, backups, or safe concurrent writes. That tradeoff is acceptable for a local teaching demo and unacceptable for real customer orders.

**Next step:** Choose a managed database, add schema migrations and transactional order writes, move account/order reads behind the existing `lib/db/` interface, and test concurrent checkout and status updates. Do this before enabling production checkout.

## 2. Payment gateway — deferred

**Cut:** Checkout records payment on delivery; it does not accept card or mobile-money payments.

**Judgment:** A gateway requires merchant onboarding, credentials, webhook verification, refund handling, and reconciliation. A fake “paid” state would misrepresent the transaction and create avoidable risk.

**Next step:** Select a supported provider and model pending, successful, failed, refunded, and reconciled payment states before integrating its hosted checkout and signed webhooks.

## 3. Courier GPS and dispatch — deferred

**Cut:** The tracking map shows an approximate route between Addis Ababa neighborhood coordinates. It does not request location permission or claim to show a courier's live position.

**Judgment:** Live tracking needs courier devices, explicit location consent, a dispatch workflow, background updates, and a retention policy. The current demo has none of those inputs; a simulated moving marker would imply data the system does not have.

**Next step:** Define the courier workflow and privacy/retention policy, then add authenticated location updates and disclose their freshness and accuracy in the customer UI.

## 4. Account recovery and email verification — deferred

**Cut:** There is no password reset, email verification, or account recovery flow.

**Judgment:** Secure recovery depends on a mail provider, expiring one-time tokens, abuse controls, and a durable identity store. A static demo account cannot safely demonstrate that full lifecycle.

**Next step:** Adopt managed identity or implement verified email delivery, one-time reset tokens, expiration, rate limiting, and audit events alongside the production database.

## 5. Authentication rate limiting and session revocation — deferred

**Cut:** The demo has no shared rate limiter or server-side revocation list; signed sessions expire after seven days.

**Judgment:** In-process counters would reset across serverless instances and give false confidence. The local stateless session is adequate to illustrate signed claims, but not to meet production account-abuse response needs.

**Next step:** Add a shared rate-limit store, alerting, session rotation/revocation, and operational procedures for compromised credentials.

## 6. Large-scale analytics and search — deferred

**Cut:** The staff dashboard summarizes the current order store and a seven-day order count; menu search/filtering operates on the small local catalog.

**Judgment:** A data warehouse, event pipeline, or search service would add infrastructure without improving the small demonstration dataset. The current charts describe order records, not audited financial settlement or business intelligence.

**Next step:** Define the decisions staff need to make, data retention and definitions for revenue, and expected catalog/order scale before selecting analytics or search infrastructure.

## Release boundary

The current target is a locally demonstrable customer and staff workflow. A public production launch is intentionally blocked on persistent storage, production identity/session controls, and a verified deployment. Lighthouse values remain pending until the actual Day 48 build is deployed and audited in both desktop and mobile profiles; see [PERF.md](./PERF.md).
