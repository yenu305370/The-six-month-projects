# 1 · Purpose and scope

This document specifies the Addis Eats API implementation as it exists at Day 74: resource boundaries, invariants, route contracts, runtime layers, cross-cutting policies, and decisions. It is the handoff reference for developers and reviewers.

**Out of scope:** UI implementation, deployment and infrastructure provisioning, production database migration, mobile clients, and payment provider settlement.

# 2 · Domain model and status

```mermaid
erDiagram
  USER ||--o{ ORDER : places
  RESTAURANT ||--o{ DISH : serves
  RESTAURANT ||--o{ ORDER : receives
  USER o{--o{ ROLE : has
  ORDER ||--|{ ORDER_LINE : contains
  DISH ||--o{ ORDER_LINE : references
  USER ||--o{ REFRESH_SESSION : owns

  USER { string id PK string email string passwordHash string restaurantId }
  ROLE { string name PK }
  RESTAURANT { number id PK string name string status }
  DISH { number id PK number restaurantId FK string name number priceSantim }
  ORDER { number id PK string customerId FK number restaurantId FK string area number totalSantim string status string paymentMethod }
  ORDER_LINE { number dishId FK number quantity number totalSantim }
  REFRESH_SESSION { string userId FK string tokenHash string expiresAt }
```

| Invariant                                                                         | Enforcement point                                                                                        |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| Dish and line quantities are positive integers; a dish belongs to one restaurant. | `src/dishes/dto/create-dish.dto.ts`; `src/orders/dto/create-order.dto.ts`; `src/orders/order.service.ts` |
| Every order line belongs to the order restaurant.                                 | `src/orders/order.service.ts`                                                                            |
| Line and order totals are safe integers in Santim.                                | `src/common/validators/is-santim-amount.decorator.ts`; `src/orders/order.service.ts`                     |
| A restaurant must accept orders before creation.                                  | `src/restaurants/restaurant.service.ts`; `src/orders/order.service.ts`                                   |
| Order reads are owner, role, or staff scoped.                                     | `src/orders/order-policy.ts`; `src/orders/order-policy.guard.ts`                                         |
| Cancel actions require customer ownership or staff role.                          | `src/orders/order-policy.ts`; `src/orders/order-policy.guard.ts`                                         |
| API credentials and refresh tokens are never returned as plaintext.               | `src/auth/auth.service.ts`; `src/users/in-memory-user.repository.ts`                                     |
| Every order starts in `pending`.                                                  | `src/orders/order.repository.ts`; `src/orders/order.service.ts`                                          |
| Every status change emits an order-status event.                                  | `src/orders/order.service.ts`; `events.ts`                                                               |
| Request bodies are limited to 16 KiB and have a request ID.                       | `src/configure-app.ts`; `src/common/middleware/request-id.middleware.ts`                                 |
| No persistent file-storage invariant is enforced.                                 | **FLAGGED:** no file-storage implementation exists in `src/` or `starter/`                               |

Status machine: same-status operations are idempotent; only these six real transitions are accepted.

| From             | To               | Enforcer                                        |
| ---------------- | ---------------- | ----------------------------------------------- |
| pending          | preparing        | `transitions.ts`; `src/orders/order-policy.ts`  |
| pending          | cancelled        | `transitions.ts`; `src/orders/order.service.ts` |
| preparing        | out-for-delivery | `transitions.ts`; `src/orders/order-policy.ts`  |
| preparing        | cancelled        | `transitions.ts`; `src/orders/order.service.ts` |
| out-for-delivery | delivered        | `transitions.ts`; `src/orders/order-policy.ts`  |
| out-for-delivery | cancelled        | `transitions.ts`; `src/orders/order.service.ts` |

# 3 · API routes

All 26 operations are tagged in Swagger. Request and query fields have examples;
failure statuses below are generated from the same route decorators as
[`openapi.json`](../addis-eats-api/starter/openapi.json). Errors use
`statusCode/message/path/timestamp/requestId`.

| Method | Route                            | Authentication / role                          | Success result           | Documented failure statuses                 |
| ------ | -------------------------------- | ---------------------------------------------- | ------------------------ | ------------------------------------------- |
| GET    | `/`                              | Public                                         | API discovery object     | 408, 429, 500                               |
| GET    | `/health`                        | Public, no throttle                            | `{ status: "ok" }`       | 408, 500                                    |
| GET    | `/api/v1/slow`                   | Bearer                                         | `{ delayed: true }`      | 401, 408, 429, 500                          |
| POST   | `/api/v1/auth/register`          | Public, throttled                              | 201 account/tokens       | 400, 408, 409, 413, 429, 500                |
| POST   | `/api/v1/auth/login`             | Public, throttled                              | 200 tokens               | 400, 401, 408, 413, 429, 500                |
| POST   | `/api/v1/auth/refresh`           | Public, throttled                              | 200 rotated tokens       | 400, 401, 408, 413, 429, 500                |
| GET    | `/api/v1/auth/me`                | Bearer                                         | Current user             | 401, 408, 429, 500                          |
| POST   | `/api/v1/auth/logout`            | Bearer                                         | 204                      | 401, 408, 429, 500                          |
| GET    | `/api/v1/dishes`                 | Bearer                                         | 200 dish page            | 400, 401, 408, 429, 500                     |
| GET    | `/api/v1/dishes/:id`             | Bearer                                         | 200 dish                 | 400, 401, 404, 408, 429, 500                |
| POST   | `/api/v1/dishes`                 | restaurant/staff + restaurant ownership policy | 201 dish + `Location`    | 400, 401, 403, 404, 408, 413, 429, 500      |
| PATCH  | `/api/v1/dishes/:id`             | restaurant/staff                               | 200 updated dish         | 400, 401, 403, 404, 408, 413, 429, 500      |
| GET    | `/api/v1/orders`                 | customer/restaurant/courier/staff              | 200 filtered/scoped page | 400, 401, 403, 408, 429, 500                |
| GET    | `/api/v1/orders/by-area`         | customer/restaurant/courier/staff              | 200 scoped area page     | 400, 401, 403, 408, 429, 500                |
| GET    | `/api/v1/orders/:id`             | customer/restaurant/courier/staff + policy     | 200 order                | 400, 401, 403, 404, 408, 429, 500           |
| PATCH  | `/api/v1/orders/:id`             | restaurant/courier/staff + policy              | 200 updated order        | 400, 401, 403, 404, 408, 409, 413, 429, 500 |
| DELETE | `/api/v1/orders/:id`             | customer/staff + policy                        | 204                      | 400, 401, 403, 408, 429, 500                |
| POST   | `/api/v1/orders`                 | customer/staff                                 | 201 order + `Location`   | 400, 401, 403, 404, 408, 409, 413, 429, 500 |
| GET    | `/api/v1/restaurants`            | Public                                         | 200 restaurant page      | 408, 429, 500                               |
| GET    | `/api/v1/restaurants/:id`        | Public                                         | 200 restaurant           | 400, 404, 408, 429, 500                     |
| GET    | `/api/v1/restaurants/:id/orders` | Public                                         | 200 order page           | 400, 404, 408, 429, 500                     |
| GET    | `/api/v1/restaurants/:id/dishes` | Public                                         | 200 dish page            | 400, 404, 408, 429, 500                     |
| POST   | `/api/v1/ai/chat`                | customer/restaurant/courier/staff              | 200 Gemini text          | 400, 401, 403, 408, 413, 429, 500, 503      |
| GET    | `/api/v1/block/lag`              | Public                                         | 200 lag snapshot         | 408, 429, 500                               |
| GET    | `/api/v1/block/blocking`         | Public                                         | 200 CSV work result      | 400, 408, 429, 500                          |
| GET    | `/api/v1/block/worker`           | Public                                         | 200 worker result        | 400, 408, 429, 500                          |

# 4 · Layers and module graph

```mermaid
flowchart LR
  HTTP["HTTP / Edge\ncontrollers, Swagger, guards, pipes, middleware"] --> APP["Application\nservices, policies, DTO orchestration"]
  APP --> DOMAIN["Domain\norder/dish/restaurant types, transitions, errors"]
  DOMAIN --> INFRA["Infrastructure\nin-memory repositories, mail, BullMQ, Socket.IO, Gemini"]
```

Day 74 module graph: `AppModule` composes `AuthModule`, `DishesModule`, `OrdersModule`, `OrdersGatewayModule`, `RestaurantsModule`, `AiModule`, and `QueueModule`; shared guards/interceptors are registered by `AppModule`. `OrderService` emits domain events and imports neither the gateway nor queue. The gateway and queue listener independently consume those events. Order creation carries the request ID through the queue job and worker-completion log.

# 5 · Cross-cutting concerns

1. **Authentication:** JWT access tokens and rotating refresh sessions; global JWT guard and public override.
2. **Authorization:** Roles guard plus order/dish ownership policies; staff has collection visibility.
3. **Validation:** global whitelist/forbid/transformation pipe, DTO constraints, Telebirr/Santim validators.
4. **Errors:** uniform structured JSON, resource-specific exceptions, 404 hiding for order confidentiality.
5. **Logging and tracing:** Pino, request-ID middleware, logging interceptor, and timeout interceptor. The order-created event and notification job preserve one request ID; email addresses, tokens, and network addresses are redacted or excluded from logs.
6. **Security:** Helmet, explicit CORS origins, 16 KiB body limit, throttling, and 429/413 responses.
7. **Notifications and events:** order-created and order-status events are consumed by the queue listener; status and dish updates are consumed by the socket gateway.
8. **Testing and observability:** unit/E2E/gateway/queue/logger suites, Newman reports, health and lag endpoints.

# 6 · Decision records

### ADR-01 — NestJS modular monolith

Decision: keep resources and infrastructure as Nest modules. Consequence: clear ownership and testability without distributed-service operational cost.

### ADR-02 — URI API versioning

Decision: `/api/v1` with a default v1 and neutral `/`/`/health`. Consequence: resource URLs are explicit and health/discovery stay stable.

### ADR-03 — In-memory repositories

Decision: implement repositories as in-memory maps behind interfaces. Consequence: fast deterministic tests; all data is lost on restart until persistence is implemented.

### ADR-04 — JWT bearer plus refresh rotation

Decision: Argon2 passwords, short-lived JWT access, and rotating refresh sessions. Consequence: replay rejection improves session safety at the cost of more token and guard complexity.

### ADR-05 — Explicit order transition table

Decision: centralize status transitions in `transitions.ts` and emit status events after repository updates. Consequence: invalid transitions share one rule; the in-process event-to-queue handoff is not durable, as documented in [`GAPS.md`](./GAPS.md).

# 7 · Divergences found
