# AUTH.md - Authentication, Authorisation & Attack Verification

## Route & Layer Protection Table

| Route / Action         | Access Level        | Protected By                             | What That Layer Proves                                                               |
| :--------------------- | :------------------ | :--------------------------------------- | :----------------------------------------------------------------------------------- |
| `/menu`                | Public              | None                                     | Route is accessible to all users and search engine crawlers.                         |
| `/orders`              | Private (Owner)     | Middleware + Page Guard + Scoped Query   | Session exists; user is verified; database query strictly filters by `session.id`.   |
| `/checkout`            | Private (Signed-In) | Middleware + Page Guard                  | Active HTTP-only session cookie exists and is valid.                                 |
| `/kitchen`             | Private (Staff)     | Page Guard + Role Check                  | User is authenticated and holds the `staff` or `admin` role.                         |
| `/admin`               | Private (Executive) | Page Guard + Role Check                  | User holds `staff` or `admin` permissions to access revenue analytics.               |
| `cancelOrder` (Action) | Private (Owner)     | Server Action Re-check + Ownership Check | Re-verifies active session inside action; checks that `order.userId === session.id`. |

---

## Verification of the Three Security Attack Vectors

### 1. Unauthenticated Server Action Invocation (`cancelOrder`)

- **Attack Attempt:** Invoking `await cancelOrder("ORD-9021")` directly from the browser console while unauthenticated.
- **Result:** Refused with an `UNAUTHORIZED` exception.
- **Line That Stopped It:** `const session = await requireAuth();` in `src/actions/orders.js`.

### 2. Accessing / Modifying Another Account's Resource by ID

- **Attack Attempt:** Executing `cancelOrder("ORD-9022")` using an order ID belonging to another user (`usr_456`) while signed in as `usr_123`.
- **Result:** Refused with a `FORBIDDEN` error.
- **Line That Stopped It:** `if (order.userId !== session.id)` in `src/actions/orders.js`.

### 3. Crafted Open Redirect Parameter (`/signin?next=...`)

- **Attack Attempt:** Navigating to `/signin?next=[link removed]`.
- **Result:** Refused external redirect; safely redirected to `/` upon successful authentication.
- **Line That Stopped It:** `if (nextParam.startsWith('/') && !nextParam.startsWith('//'))` in `src/actions/auth.js`.
