# Authentication and Authorization

This document describes the Day 48 route boundaries, the server-side layers that enforce them, and three concrete attacks to use in a local security walkthrough. These are implementation proofs and manual-check expectations; they are not a claim that a penetration test has been run.

## Routes and what they prove

| Route | Access | What to demonstrate |
| --- | --- | --- |
| `/`, `/menu`, `/menu/[id]`, `/cart` | Public | Browsing and cart state are available without an account. |
| `/signin`, `/signup` | Public | Sign-in accepts configured accounts; sign-up can create customer accounts only. |
| `POST /signout` | Signed-in session | The route clears the session cookie. |
| `/checkout`, `/orders`, `/orders/[id]` | Customer session | Checkout requires a session; history and details are limited to the current customer. |
| `/track/[id]` | Owning customer | A customer can see only their order status and approximate neighborhood map. |
| `/kitchen` | Staff session | Customers cannot view the staff preparation queue. |
| `/dashboard`, `/admin` | Staff session | Revenue, order summaries, and order rows are staff-only. `/admin` reuses the dashboard page. |
| `/admin/operations` | Staff session | The operations console is a separate staff page. |
| `GET /api/orders/[id]` | Owning customer | Returns only the status for the customer's own order. |
| `GET /api/orders/[id]/stream`, `POST /api/track` | Owning customer | Live status and fallback polling both check session and order ownership. |
| `GET /api/admin/dashboard/export` | Staff session | CSV export is protected independently of the dashboard UI. |

## Enforcement layers

1. **Browser UI:** hides or disables controls for usability. It is not an authorization boundary; a caller can send requests directly.
2. **`proxy.js`:** checks for a session cookie on protected page paths and redirects requests without one. Cookie presence alone proves nothing about a user's identity or role.
3. **`lib/auth.js` and the protected layout:** verify the HMAC signature and expiry, then provide the trusted session. In production, `SESSION_SECRET` must be at least 32 characters; a development-only fallback is used outside production.
4. **Pages, API routes, and server actions:** enforce the needed role and/or ownership at the data boundary. Staff CSV export and status changes check the staff role; order routes compare the order owner with the signed-in session ID.
5. **Domain/data helpers:** checkout resolves dish IDs against the server catalog, recalculates prices, validates quantities, and saves an order. Cancellation and status transitions enforce allowed state changes.

## Three attack walkthroughs

Run these checks only against the local demo with sample data. The expected outcomes below describe the code's intended behavior; perform the requests to collect actual evidence for a security review.

### 1. IDOR: read another customer's order

**Attempt:** Sign in as customer A, note an order ID, then sign in as customer B and request customer A's `/orders/[id]`, `/track/[id]`, `GET /api/orders/[id]`, or status stream.

**Expected defense:** Pages conceal the order as not found; APIs reject the request. Order history is queried by the signed-in user ID. The same ownership check is repeated for the streaming and fallback tracking endpoints.

**What it proves:** Knowing or guessing an order ID is not sufficient to read its details or status.

### 2. Privilege escalation: change a customer session to staff

**Attempt:** Sign in as a customer and try `/admin`, `/admin/operations`, `/kitchen`, or the CSV endpoint. Also alter the role text in the session cookie and retry.

**Expected defense:** A customer session is redirected away from staff pages and receives a forbidden response from the staff export. Editing a signed token invalidates its HMAC, so it cannot turn a customer session into a staff session. Public registration assigns only the `customer` role.

**What it proves:** Hiding staff links in the browser is not the protection; role checks and the session signature are.

### 3. Open redirect: send sign-in to an attacker-controlled site

**Attempt:** Open `/signin?next=https://attacker.example` or `/signin?next=//attacker.example`, then sign in.

**Expected defense:** `safeRedirectPath` accepts only a same-origin path and falls back to `/` for external or protocol-relative URLs.

**What it proves:** The post-login `next` parameter cannot send a user to an arbitrary external origin.

## Session and account details

- Sessions are HMAC-SHA256 signed, expire after seven days, and use `HttpOnly`, `SameSite=Lax`, and `Secure` in production cookies.
- Registered customer passwords are stored as salted `scrypt` hashes in `.addis-eats/users.json`; plaintext passwords are not persisted.
- Staff accounts come from environment variables and cannot be registered through the public sign-up form.
- The session is stateless: logout clears the browser cookie, but there is no server-side revocation list for a copied token before expiry.
- Local JSON accounts and orders are not durable shared storage. Do not use this design for a multi-instance production service.

## Production work still required

Move accounts and orders to persistent shared storage, use managed identity or add recovery and verification flows, add authentication rate limiting and monitoring, and define session revocation/rotation. Reassess CSRF protections if cookie or `SameSite` behavior changes. Do not use the demo credentials in production.
