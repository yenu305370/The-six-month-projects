# Authentication status

Demo authentication stores only a user ID in `sessionStorage`. It uses no passwords, is not secure, and is intended only for local demonstration.

The seeded `admin@sheggar.demo` account provides the admin role. Demo sign-up creates renter accounts and optionally owner accounts. Connecting MySQL does not make this client-side authentication secure.

`safeReturnPath(value, fallback='/')` accepts only same-origin relative paths and rejects external URLs, protocol-relative paths, backslashes, and control characters.
