# Addis Eats - Authentication & Authorization Architecture

## Protected Surfaces Matrix

| Path        | Edge Middleware Layer                                                                        | Server Route / Component Layer                                         | Database / Action Layer                                                                                             |
| :---------- | :------------------------------------------------------------------------------------------- | :--------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------ |
| `/checkout` | Verifies presence of `addis_session`. Redirects missing cookies to `/signin?next=/checkout`. | Calls `requireAuth()` before parsing cart.                             | Re-verifies user session ID before creating the order.                                                              |
| `/orders`   | Enforces authenticated session cookie presence.                                              | Calls `requireAuth()`. Reads `session.userId`.                         | Executes queries strictly bounded with `WHERE user_id = :userId` to prevent IDOR / horizontal privilege escalation. |
| `/kitchen`  | Checks cookie and validates `session.role === 'staff'`. Non-staff are routed away.           | `requireStaff()` is called server-side prior to rendering order queue. | State updates (e.g., advancing cooking status) enforce staff verification on the API handler.                       |

## Open Redirect Prevention

In `app/signin/page.js`, destination paths provided in `?next=` are validated against `safeNext`:

```javascript
const safeNext =
  rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
    ? rawNext
    : "/";
```
