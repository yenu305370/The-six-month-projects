# Addis Eats Authentication & Route Protection

## Architecture Overview

- **Session Mechanism**: Signed JWT stored inside an `httpOnly`, `secure`, `sameSite=lax` cookie (`addis_eats_session`).
- **Session Helper**: `getSession()` verifies the JWT signature and extracts user metadata across Server Components, Route Handlers, and Server Actions.

---

## Protected Routes & Verification Layers

| Route       | Protection Layer            | What It Proves                                                                                                                                     |
| :---------- | :-------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------- |
| `/checkout` | **Middleware**              | Confirms an active session token exists before routing to checkout.                                                                                |
| `/checkout` | **Server Action / Handler** | Re-verifies `getSession()` on submission to ensure the user did not sign out while on page.                                                        |
| `/orders`   | **Middleware**              | Verifies existence of a valid session token; redirects to `/signin?next=/orders` if missing.                                                       |
| `/orders`   | **Page Surface & DB Query** | Scopes data query exclusively to `session.userId`, proving that the user can only read their own records and cannot view another account's orders. |
| `/kitchen`  | **Middleware**              | Enforces that an authenticated user has `session.role === 'staff'`.                                                                                |
| `/kitchen`  | **Server Component**        | Secondary server-side check ensuring the role is staff prior to rendering operational kitchen queue data.                                          |

---

## Security Mitigations

1. **Open-Redirect Prevention (`next` parameter):**
   - The sign-in form and server action inspect `next`.
   - Any value not starting with `/` (e.g., `https://malicious-site.com`) or starting with `//` (protocol-relative URLs) is rejected and defaulted to `/orders`.

2. **Ownership on Write:**
   - Every mutating action calls `getSession()` and embeds `session.userId` into the database record rather than accepting a `userId` parameter from the client payload.

3. **Tamper-Proof Roles:**
   - User roles are encoded into the server-signed JWT, preventing client-side role manipulation.
