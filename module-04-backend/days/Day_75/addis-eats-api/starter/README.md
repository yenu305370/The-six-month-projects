# Day 74 starter guide

## Start the API

From this directory, install dependencies and create a local environment file:

```sh
npm ci
cp .env.example .env
```

Set different random values of at least 32 characters for
`JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`. Set `SEED_USER_PASSWORD` to a
local test password, and set `REDIS_URL` to a running Redis instance (default:
`redis://127.0.0.1:6379`). Keep `.env`, tokens, and captured logs out of git.

Start the API with `npm run start:dev`, then open
[`http://localhost:3000/docs`](http://localhost:3000/docs). The OpenAPI
document includes examples for request fields and documented failures. Public
routes do not require a token; the `/docs` authorization control is available
for protected routes.

## Trace an order safely

With the API and Redis running, use the seeded customer password from
`SEED_USER_PASSWORD`:

```sh
node scripts/demo-order.mjs
```

The helper logs only a correlation ID, order ID, and status; it never prints
the access token. Start the API with logs captured to `demo-run.log`, then run
`DEMO_LOG_PATH=demo-run.log DEMO_REQUEST_ID=<id> node scripts/verify-demo-logs.mjs`.
The verifier requires the request, order, queue, delivery, and completion log
milestones to share that ID and rejects common token/address patterns.

## Run automated checks

```sh
npm run lint
npm test
npm run test:e2e
npm run test:ws
npm run build
npm run openapi:export
npm run postman:build
npm run openapi:check
```

The Postman collection starts with `00 OpenAPI Route Import`, generated from
the committed `openapi.json`, followed by curated API scenarios. To run the
Newman suite, copy `postman/local.example.json` to the ignored
`postman/local.json`, set `seedUserPassword`, start the API, and run
`npm run test:api`.

Use `bash final-check.sh` after recording a demo trace. The script compares the
inherited `GAPS.md` and `SECURITY.md` to Day 73, checks the OpenAPI import, runs
the suite, and enforces the 30-minute verification limit. The classmate
observation is deliberately separate; follow `readme-observer.md` and do not
mark it passed without a real observer.

See [`demo.md`](./demo.md), [`demo.template.md`](./demo.template.md), and
[`swagger-checklist.md`](./swagger-checklist.md) for the walkthrough.
