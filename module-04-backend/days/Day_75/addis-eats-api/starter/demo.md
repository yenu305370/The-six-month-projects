# Day 74 API handoff demo

The eight-step walkthrough is designed to work from a clean checkout. Use a
local Redis service and keep `.env`, captured logs, and access tokens out of
version control.

1. Install dependencies and set up local environment values:

   ```sh
   npm ci
   cp .env.example .env
   ```

   Set distinct 32-character `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`
   values, `SEED_USER_PASSWORD`, and `REDIS_URL=redis://127.0.0.1:6379`.

2. Start the API and capture its logs in a local-only file:

   ```sh
   npm run start:dev 2>&1 | tee demo-run.log
   ```

3. Open [Swagger UI](http://localhost:3000/docs). Inspect the tags, examples,
   Bearer requirements, and failure responses; try the health endpoint.

4. In a second terminal, submit one order. The helper logs only its request ID,
   order ID, and status; it never prints the access token:

   ```sh
   node scripts/demo-order.mjs
   ```

5. Copy the printed `requestId` and confirm the request completed successfully.
   The helper keeps the access token only in memory.

6. Verify the same ID connects the HTTP request, order creation, enqueue,
   worker start, delivery, and completed-job logs:

   ```sh
   DEMO_LOG_PATH=demo-run.log DEMO_REQUEST_ID=<printed-request-id> node scripts/verify-demo-logs.mjs
   ```

7. Regenerate the committed OpenAPI document and import every operation into
   the collection, checking examples and non-empty bodies:

   ```sh
   npm run openapi:export
   npm run postman:build
   node scripts/check-openapi.mjs
   ```

8. Run the final verification and record the time; repeat the demo and final
   check once more, targeting under ten minutes for the second rehearsal:

   ```sh
   DEMO_LOG_PATH=demo-run.log DEMO_REQUEST_ID=<printed-request-id> bash final-check.sh
   ```

## Rehearsal record

| Run    | Duration | Result |
| ------ | -------: | ------ |
| First  |    67.2s | Passed: order trace and final-check |
| Second |    70.0s | Passed: order trace and final-check |

## Observer record

The silent classmate protocol is in [readme-observer.md](./readme-observer.md).
Record its result only after a real observer completes it.
