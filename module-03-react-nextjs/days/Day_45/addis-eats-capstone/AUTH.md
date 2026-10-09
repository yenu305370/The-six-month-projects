# AUTH.md - Sessions and Access Control

## Sign-in

- Sign-in is a server action in `actions/auth.js`.
- Local demo customer: `user@example.com` / `password123`.
- Local demo staff: `staff@example.com` / `password123`.
- Production requires `SESSION_SECRET` (at least 32 characters), `ADDIS_CUSTOMER_EMAIL`, `ADDIS_CUSTOMER_PASSWORD`, `ADDIS_STAFF_EMAIL`, and `ADDIS_STAFF_PASSWORD`.
- A signed, seven-day `session_token` cookie is HTTP-only, `SameSite=Lax`, path `/`, and Secure in production.
- Redirect destinations are restricted to same-origin paths to prevent open redirects.

## Route and action checks

| Surface | Enforcement |
| --- | --- |
| `/orders`, `/checkout`, `/kitchen` | Middleware checks cookie presence; each page then validates the signed session. |
| `/orders/[id]` and `/api/orders/[id]` | Verifies the session and scopes the requested order to `session.id`; another account's order is denied. |
| `/kitchen` | Requires a verified staff session. |
| `placeOrder` | Revalidates the session in the server action, validates input and menu item IDs, and calculates prices on the server. |
| `cancelOrder` | Revalidates the session, checks order ownership, and only allows cancellation while status is `PENDING`. |
| `/signout` | Accepts same-origin POST only and clears the session cookie. |

## Demo boundaries

Accounts are configured demo identities, not users in a persistent identity database. Orders are stored in the local JSON demo store described in [DATA.md](./DATA.md); deploy a database-backed identity and order system before operating this as a production ordering service.
