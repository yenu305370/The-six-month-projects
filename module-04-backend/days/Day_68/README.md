# Day 68 - Durable notification queues

Day 68 moves notification delivery off the request path and into a Redis-backed
BullMQ worker. It also compares blocking CPU work with a worker thread and
measures event-loop delay.

## What this day covers

- Event-loop delay sampling every ten seconds.
- A blocking CSV-work route compared with the worker-thread route.
- Order confirmations and triage messages enqueued for background delivery.
- Five delivery attempts with exponential backoff.
- Stable job IDs and worker-side idempotency to prevent duplicate delivery.
- A weekly orphan sweep that enqueues work for the worker instead of processing
  notifications inside the scheduler.
- Completion/failure logging and graceful worker shutdown.

## Run locally

Requirements: Node.js, npm, and a reachable Redis instance.

```powershell
cd module-04-backend\days\Day_68\addis-eats-api\starter
npm ci
Copy-Item .env.example .env
```

Set distinct `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values in `.env`, and
set `REDIS_URL` to the Redis instance. Start Redis, then run:

```powershell
npm run start:dev
```

Set `MAILER_MODE=broken` in `.env` to demonstrate notification retries. Remove
that setting to use the normal console mailer.

## Verify

```powershell
npm run build
npm run test:queue
```

Compare `/api/v1/block/blocking?rows=1000000` and
`/api/v1/block/worker?rows=1000000`, and inspect `/api/v1/block/lag` before and
after each request. The API setup guide is in
[addis-eats-api/README.md](./addis-eats-api/README.md). The Postman collection
and usage notes are in [postman_documentation/](./postman_documentation/).
