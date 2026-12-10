# Addis Eats API

## Run

From `starter/`, install dependencies and configure two distinct secrets:

```sh
npm ci
cp .env.example .env
```

Set `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` in `.env` to separate random
values of at least 32 characters. Keep `.env` out of version control. Start the
API with `npm run start:dev`; it loads `.env` automatically.

The API uses short-lived HS256 access tokens and rotating refresh tokens.
Register with `POST /api/v1/auth/register`, log in with
`POST /api/v1/auth/login`, and send `Authorization: Bearer <accessToken>` to
protected endpoints. Use `POST /api/v1/auth/refresh` to rotate an expired
access token and its refresh token. `GET /api/v1/auth/me` returns the
authenticated user. Restaurant routes are public; dishes and orders require a
valid bearer token.

The in-memory seed creates two customers, one restaurant account, and one
courier account. Their passwords are random unless `SEED_USER_PASSWORD` is set
when the API starts. Set that variable in the API environment to a local test
password to enable the authorization matrix; the four accounts use that
password. Open [Swagger UI](http://localhost:3000/docs) for the
Bearer-authenticated OpenAPI contract.

The seed customers are `almaz@example.test` and `dawit@example.test`; order
1002 is Dawit's order. To try real-time updates, open
`http://localhost:3000/live.html`, log in through `/api/v1/auth/login`, and
paste each access token into a pane. Almaz must be denied when watching order
1002. To see a live PATCH, use the restaurant access token in one pane and
Almaz's token in the other, set both panes to order 1001, connect both, then
PATCH the status from either pane. The watcher receives `order.status.changed`
and reconnects automatically rejoin and fetch the current REST state.

See [`starter/ws-matrix.md`](./starter/ws-matrix.md) for all eight scenarios.
Run `npm run test:ws` for the focused socket tests.

## Verification

Run `npm run auth:flow` to build and exercise registration, login, public and
protected routes, access-token expiry, refresh rotation, and token replay
rejection. The script generates temporary secrets and credentials at runtime.
Run `npm test`, `npm run test:e2e`, `npm run lint`, and `npm run build` for
focused automated checks. Start the API with `SEED_USER_PASSWORD` set, then run
`bash authz-matrix.sh` to compare all 24 requests against `rules.md`.

## Security acceptance

- Passwords and stored refresh tokens use Argon2id hashes.
- Registration and `/auth/me` responses never expose credential hashes.
- Login uses one generic failure message for unknown email and wrong password.
- JWT verification pins HS256; the global guard supports explicit `@Public()`
  routes.
- Order reads and actions use a deny-by-default policy; unauthorized member
  requests return 404 to conceal other customers' orders.
- Refresh verifies the stored token hash and atomically rotates it.
- `.env.example` contains only unset secret names; `.env` is ignored.
- The API-key guard and API-key configuration have been removed.

## Background notification queue

Order confirmations and triage messages are processed by a BullMQ worker
backed by Redis. Configure `REDIS_URL` in `.env`, start Redis before starting
the API, and use `npm run test:queue` for the focused queue tests. Notification
jobs use five attempts with exponential backoff and stable IDs; the worker
records successful deliveries so a duplicate job does not send the same
message twice.

The weekly orphan sweep only enqueues a sweep job. The worker re-enqueues
exhausted notification jobs and logs completed and failed attempts. Set
`MAILER_MODE=broken` to exercise retry behaviour.

The `/api/v1/block/lag`, `/api/v1/block/blocking`, and
`/api/v1/block/worker` routes expose event-loop delay and the blocking versus
worker-thread comparison. Run `npm run build` and `npm run test:queue` from
`starter/` to verify the API and queue logic.

## Gemini AI chat

Set `GEMINI_API_KEY` in `starter/.env` and optionally set `GEMINI_MODEL`
(the default is `gemini-2.5-flash`). Restart the API, authenticate, and call:

```sh
curl -X POST http://localhost:3000/api/v1/ai/chat \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{"message":"Recommend an Ethiopian dish."}'
```
