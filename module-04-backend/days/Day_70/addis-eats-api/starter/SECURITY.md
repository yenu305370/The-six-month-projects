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

Tested on 2026-11-25 against the local in-memory API at
`http://127.0.0.1:3000`. No external host was contacted.

| #   | Attack                                                   | Expected result                                                                     | Actual result                                                                                                             | Status |
| --- | -------------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ------ |
| 1   | Inspect response security headers                        | `X-Powered-By` absent; HSTS present                                                 | `X-Powered-By` absent; `Strict-Transport-Security` present                                                                | PASS   |
| 2   | Allowed-origin CORS preflight                            | Exact origin, credentials, and allowed methods returned                             | Configured origin, credentials, and `GET` method returned                                                                 | PASS   |
| 3   | Disallowed-origin CORS request                           | No `Access-Control-Allow-Origin` for the unlisted origin                            | No allow-origin header returned for `http://localhost:4173`                                                               | PASS   |
| 4   | Register with an injected `roles` field                  | HTTP 400; roles are not accepted from registration input                            | HTTP 400 in the standard error shape                                                                                      | PASS   |
| 5   | Register with an object-valued NoSQL operator in `email` | HTTP 400; no query/operator interpretation                                          | HTTP 400 in the standard error shape                                                                                      | PASS   |
| 6   | Submit a 20,000-byte body                                | HTTP 413 in the standard error shape; no stack trace                                | HTTP 413; standard fields and request ID present; no stack trace                                                          | PASS   |
| 7   | Request a missing restaurant                             | HTTP 404 in the standard error shape; no stack trace                                | HTTP 404; standard fields and request ID present; no stack trace                                                          | PASS   |
| 8   | Send six wrong login attempts                            | First five HTTP 401; sixth HTTP 429 with `Retry-After` and request ID               | Five 401 responses, then HTTP 429 with positive `Retry-After` and matching request ID                                     | PASS   |
| 9   | Exceed registration and refresh limits                   | HTTP 429 with `Retry-After` and request ID; validation failures stay safe           | Registration and refresh each returned five safe failures, then 429 with `Retry-After` and request ID                     | PASS   |
| 10  | Exercise global and exempt limits                        | Restaurant list: 400/400 pass; default route: 301st throttled; health: 320/320 pass | 300 default reads passed then 301st returned 429; all 400 list reads and 320 health checks returned 200 within one minute | PASS   |
