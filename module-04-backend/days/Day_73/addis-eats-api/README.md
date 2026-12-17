# Addis Eats API

## Concern ownership

See [the Day 70 concern-ownership table](../../inventory/concern-ownership.md)
for the repository's fourteen implementation concerns, their owning files or
directories, and identified gaps.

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

The in-memory seed creates two customers, two restaurant accounts (restaurant
IDs 1 and 2), one courier account, and staff. Their passwords are random unless
`SEED_USER_PASSWORD` is set when the API starts. Set that variable in the API
environment to a local test password to enable the authorization matrix; all
seeded accounts use that password. Open [Swagger UI](http://localhost:3000/docs) for the
Bearer-authenticated OpenAPI contract.

The seed customers are `almaz@example.test` and `dawit@example.test`; order
1002 is Dawit's order. To try real-time updates, open
`http://localhost:3000/live.html`, log in through `/api/v1/auth/login`, and
paste each access token into a pane. Almaz must be denied when watching order 1002. To see a live PATCH, use the restaurant access token in one pane and
Almaz's token in the other, set both panes to order 1001, connect both, then
PATCH the status from either pane. The watcher receives `order.status.changed`
and reconnects automatically rejoin and fetch the current REST state.

See [`starter/ws-matrix.md`](./starter/ws-matrix.md) for all eight order-socket
scenarios. For dish-room isolation, open `/dish-live.html` in two separate
browser profiles, log in with `restaurant@example.test` and
`restaurant2@example.test`, and update a dish from one profile. Only that
restaurant's profile should receive `dish.updated`. The automated
`npm run test:ws` suite also checks this isolation with two authenticated
sockets.

## Verification

Run `npm run auth:flow` to build and exercise registration, login, public and
protected routes, access-token expiry, refresh rotation, and token replay
rejection. The script generates temporary secrets and credentials at runtime.
Run `npm test`, `npm run test:e2e`, `npm run test:ws`, `npm run lint`, and
`npm run build` for automated checks. Start the API with `SEED_USER_PASSWORD`
set, then run `bash authz-matrix.sh` to check the 45 role cells across the
restaurant, dish, and order routes (70 HTTP requests).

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
- Dish creation is restricted to restaurant/staff roles; restaurants can only
  create or update dishes owned by their restaurant and cannot transfer them.
- Order status and dish update events are emitted after successful service
  changes; queue and gateway consumers are separate from `OrderService`.
- `bash attack.sh` reruns the ten Day 63 attacks and
  `bash attack-11-13.sh` checks the three new dish-ownership attacks. Results
  and run date are recorded in [`starter/SECURITY.md`](./starter/SECURITY.md).
- Accepted non-goals and reasons are listed in
  [`../docs/GAPS.md`](../docs/GAPS.md); no release-blocking Day 73 gaps are
  hidden by the completion claim.

## Gemini AI chat

Set `GEMINI_API_KEY` in `starter/.env` and optionally set `GEMINI_MODEL`
(the default is `gemini-2.5-flash`). Restart the API, authenticate, and call:

```sh
curl -X POST http://localhost:3000/api/v1/ai/chat \
  -H "Authorization: Bearer <accessToken>" \
  -H "Content-Type: application/json" \
  -d '{"message":"Recommend an Ethiopian dish."}'
```

# Day 73

## By the end of today I will understand

- Why a new endpoint inherits nothing it was not explicitly given
- Why a security check that passed last week must be re-run after a day of changes
- How to audit authorisation route by route rather than by reading controllers
- Which events belong on a socket, which in a queue, and which nowhere at all
- Why an event fired from the wrong layer is a bug that only appears under load
- What "feature complete" means, and why declaring it is a decision rather than an observation

## Deliverables

- Produce a route-by-route authorisation matrix and find the row that is wrong
- Re-run the ten attacks against an API that has changed, and record the result
- Emit a domain event from a service and consume it in both a gateway and a worker
- Push a live update for a change made through an endpoint written yesterday
- Enqueue a notification from a status transition without touching the request path
- Declare the build finished, and write down what that decision excludes
