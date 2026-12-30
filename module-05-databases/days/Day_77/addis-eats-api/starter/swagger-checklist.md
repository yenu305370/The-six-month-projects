# Swagger review checklist

Use `/docs` as a first-time API consumer. Verify all six items:

1. Every operation appears under a meaningful tag, including system,
   diagnostics, AI, authentication, dishes, orders, and restaurants.
2. Every path and query parameter shows a usable example and its constraints.
3. Every request-body field has an example; nested order lines show both
   `dishId` and `quantity`.
4. Each operation documents its success response and the failure statuses
   listed in `../docs/DESIGN.md`.
5. Protected operations identify Bearer authentication; public operations do
   not require a token.
6. The committed `openapi.json` imports into the Postman collection, and every
   operation with a request body has a non-empty JSON example.

Run `npm run openapi:export`, `npm run postman:build`, and
`node scripts/check-openapi.mjs` after changing route metadata.
