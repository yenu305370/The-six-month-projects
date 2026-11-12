# Day 55 acceptance

- [x] `GET /api/dishes` returns all eight seeded dishes.
- [x] `GET /api/dishes/:id` returns a dish or `404` when it does not exist.
- [x] `GET /api/dishes?restaurantId=1` returns only that restaurant's dishes.
- [x] `POST /api/dishes` validates the required name, positive integer `priceSantim`, and `restaurantId`.
- [x] A dish for a restaurant that does not exist is rejected.
- [x] The dishes service has no `@nestjs/common` import; TypeScript strict mode passes with no `any`.
- [x] All five calls in `starter/requests-dishes.http` behave as documented.
