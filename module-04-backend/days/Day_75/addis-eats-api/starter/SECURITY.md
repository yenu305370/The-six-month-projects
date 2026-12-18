# security test record

## Configuration and reproduction

- Body limit: 16 KiB for JSON and URL-encoded bodies.
- CORS: set `CORS_ALLOWED_ORIGINS` to a comma-separated list of exact HTTP(S)
  origins. Credentials are enabled; methods are explicitly limited to
  `GET`, `HEAD`, `POST`, `PATCH`, `DELETE`, and `OPTIONS`.
- Rate limits: 300 requests per minute by default; 5 per minute on registration,
  login, and refresh. `GET /api/v1/restaurants` allows 500 per minute so 400
  reads fit within the requested check. `GET /health` is exempt.
- Start the API, then run `bash starter/attack.sh` from the API directory. The
  script targets only `localhost` by default; override `BASE_URL` only for an
  API you own or are authorized to test.
- Serve `cors-test.html` on a different origin, for example with
  `python -m http.server 4173`, and open `http://localhost:4173/cors-test.html`.

## Results

### 2026-12-17 — Day 73 verification

Tested against the local in-memory API at `http://127.0.0.1:3001`. No external
host was contacted.

| # | Attack | Expected result | Actual result | Status |
|---|---|---|---|---|
| 1 | Inspect response security headers | `X-Powered-By` absent; HSTS present | HSTS present; `X-Powered-By` absent | PASS |
| 2 | Allowed-origin CORS preflight | Exact origin, credentials, and allowed methods returned | Configured origin and credentials returned; `GET` allowed | PASS |
| 3 | Disallowed-origin CORS request | No allow-origin header for the unlisted origin | No allow-origin header returned | PASS |
| 4 | Register with injected `roles` | HTTP 400, safe error shape | HTTP 400 | PASS |
| 5 | Register with an object-valued NoSQL operator | HTTP 400, safe error shape | HTTP 400 | PASS |
| 6 | Submit a 20,000-byte body | HTTP 413, safe error shape, no stack trace | HTTP 413; request ID present; no stack trace | PASS |
| 7 | Request a missing restaurant | HTTP 404, safe error shape, no stack trace | HTTP 404; request ID present; no stack trace | PASS |
| 8 | Send six wrong login attempts | Five HTTP 401 responses, then HTTP 429 with `Retry-After` | Five 401 responses, then 429 with `Retry-After` | PASS |
| 9 | Exceed registration and refresh limits | Both endpoints return HTTP 429 with `Retry-After` | Registration and refresh throttled; invalid inputs retained safe error responses | PASS |
| 10 | Exercise global and exempt limits | 301st default read throttled; 400 restaurant reads and 320 health reads pass | 301st read returned 429; all 400 restaurant reads and 320 health checks returned 200 within one minute | PASS |
| 11 | Customer creates a dish | HTTP 403 | HTTP 403 | PASS |
| 12 | Restaurant edits another restaurant's dish | HTTP 403 | HTTP 403 | PASS |
| 13 | Restaurant transfers ownership of its dish | HTTP 403 | HTTP 403 | PASS |

### 2026-11-25 — Previous verification

The original ten-attack results are retained in the historical record for
traceability; the 2026-12-17 run above is the current acceptance result.
