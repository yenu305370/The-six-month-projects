# Addis Eats concern ownership

| Concern | What exists | Owned by | Since |
|---|---|---|---|
| Resources | Restaurants, dishes, orders, and users resources | `../addis-eats-api/starter/src/restaurants/`, `../addis-eats-api/starter/src/dishes/`, `../addis-eats-api/starter/src/orders/`, `../addis-eats-api/starter/src/users/` | Day 55 |
| Validation | Global validation pipe, DTO rules, and custom Santim/Telebirr validators | `../addis-eats-api/starter/src/configure-app.ts`, `../addis-eats-api/starter/src/dishes/dto/`, `../addis-eats-api/starter/src/orders/dto/`, `../addis-eats-api/starter/src/auth/auth.dto.ts`, `../addis-eats-api/starter/src/common/validators/` | Day 58 |
| Errors | Global exception filter and resource-specific error constants | `../addis-eats-api/starter/src/common/http/all-exceptions.filter.ts`, `../addis-eats-api/starter/src/restaurants/restaurant.errors.ts`, `../addis-eats-api/starter/src/dishes/dish.errors.ts`, `../addis-eats-api/starter/src/orders/order.errors.ts` | Day 58 |
| Logging | Pino configuration, request-ID middleware, and logging interceptor | `../addis-eats-api/starter/logger.config.ts`, `../addis-eats-api/starter/src/common/middleware/request-id.middleware.ts`, `../addis-eats-api/starter/src/common/interceptors/logging.interceptor.ts` | Day 60 |
| Docs | Gated Swagger setup and exported OpenAPI document | `../addis-eats-api/starter/swagger.setup.ts`, `../addis-eats-api/starter/src/configure-app.ts`, `../addis-eats-api/starter/openapi.json` | Day 60 |
| Authentication | Argon2, JWT access/refresh tokens, refresh rotation, and replay rejection | `../addis-eats-api/starter/src/auth/`, `../addis-eats-api/starter/src/users/in-memory-user.repository.ts` | Day 61 |
| Authorisation | JWT and roles guards plus an ownership policy for orders | `../addis-eats-api/starter/src/auth/jwt-auth.guard.ts`, `../addis-eats-api/starter/src/common/guards/roles.guard.ts`, `../addis-eats-api/starter/src/orders/order-policy.ts`, `../addis-eats-api/starter/src/orders/order-policy.guard.ts` | Day 62 |
| Security | Helmet, CORS, body limits, throttling, and timeout protection | `../addis-eats-api/starter/src/configure-app.ts`, `../addis-eats-api/starter/src/app.module.ts`, `../addis-eats-api/starter/src/common/guards/request-throttler.guard.ts`, `../addis-eats-api/starter/src/common/interceptors/timeout.interceptor.ts` | Day 63 |
| Storage | No file-storage interface, local-storage implementation, or image-processing implementation found | Gap: no owning file or directory | Day 64 |
| Notifications | Mailer interface and implementations plus notification application service | `../addis-eats-api/starter/src/notifications/notifications.service.ts`, `../addis-eats-api/starter/mail/` | Day 65 |
| Real-time | Socket.IO order gateway, WebSocket authentication, rooms, and event emission | `../addis-eats-api/starter/gateway/orders.gateway.ts`, `../addis-eats-api/starter/gateway/ws-auth.ts`, `../addis-eats-api/starter/gateway/orders-gateway.module.ts`, `../addis-eats-api/starter/events.ts` | Day 66 |
| AI | Direct Gemini HTTP integration | `../addis-eats-api/starter/src/ai/ai.service.ts`; Gap: provider interface and fake implementation are missing | Day 67 |
| Jobs | BullMQ client, producer, processor, queue module, and weekly scheduler | `../addis-eats-api/starter/queue/`, `../addis-eats-api/starter/src/orders/orders.module.ts` | Day 68 |
| Tests | Unit, E2E, gateway, queue, logger, authorization, and Newman/Postman suites | `../addis-eats-api/starter/test/`, `../addis-eats-api/starter/authz-matrix.sh`, `../addis-eats-api/starter/postman/`, `../addis-eats-api/starter/package.json` | Day 69 |

# Day 69 inventory

Day 69 owns the test and reporting work for the Addis Eats API. The separate
inventory remains at
`../../Day_69/inventory/concern-ownership.md`.

| Concern | What exists | Owned by | Since |
|---|---|---|---|
| Resources | Restaurants, dishes, orders, and users resources | `../../Day_69/addis-eats-api/starter/src/restaurants/`, `../../Day_69/addis-eats-api/starter/src/dishes/`, `../../Day_69/addis-eats-api/starter/src/orders/`, `../../Day_69/addis-eats-api/starter/src/users/` | Day 55 |
| Validation | Global validation pipe, DTO rules, and custom Santim/Telebirr validators | `../../Day_69/addis-eats-api/starter/src/configure-app.ts`, `../../Day_69/addis-eats-api/starter/src/dishes/dto/`, `../../Day_69/addis-eats-api/starter/src/orders/dto/`, `../../Day_69/addis-eats-api/starter/src/common/validators/` | Day 58 |
| Errors | Global exception filter and resource-specific error constants | `../../Day_69/addis-eats-api/starter/src/common/http/all-exceptions.filter.ts`, `../../Day_69/addis-eats-api/starter/src/restaurants/restaurant.errors.ts`, `../../Day_69/addis-eats-api/starter/src/dishes/dish.errors.ts`, `../../Day_69/addis-eats-api/starter/src/orders/order.errors.ts` | Day 58 |
| Logging | Pino configuration, request-ID middleware, and logging interceptor | `../../Day_69/addis-eats-api/starter/logger.config.ts`, `../../Day_69/addis-eats-api/starter/src/common/middleware/request-id.middleware.ts`, `../../Day_69/addis-eats-api/starter/src/common/interceptors/logging.interceptor.ts` | Day 60 |
| Docs | Gated Swagger setup and exported OpenAPI document | `../../Day_69/addis-eats-api/starter/swagger.setup.ts`, `../../Day_69/addis-eats-api/starter/src/configure-app.ts`, `../../Day_69/addis-eats-api/starter/openapi.json` | Day 60 |
| Authentication | Argon2, JWT access/refresh tokens, refresh rotation, and replay rejection | `../../Day_69/addis-eats-api/starter/src/auth/`, `../../Day_69/addis-eats-api/starter/src/users/in-memory-user.repository.ts` | Day 61 |
| Authorisation | JWT and roles guards plus an ownership policy for orders | `../../Day_69/addis-eats-api/starter/src/auth/jwt-auth.guard.ts`, `../../Day_69/addis-eats-api/starter/src/common/guards/roles.guard.ts`, `../../Day_69/addis-eats-api/starter/src/orders/order-policy.ts`, `../../Day_69/addis-eats-api/starter/src/orders/order-policy.guard.ts` | Day 62 |
| Security | Helmet, CORS, body limits, throttling, and timeout protection | `../../Day_69/addis-eats-api/starter/src/configure-app.ts`, `../../Day_69/addis-eats-api/starter/src/app.module.ts`, `../../Day_69/addis-eats-api/starter/src/common/guards/request-throttler.guard.ts`, `../../Day_69/addis-eats-api/starter/src/common/interceptors/timeout.interceptor.ts` | Day 63 |
| Storage | No file-storage interface, local-storage implementation, or image-processing implementation found | Gap: no owning file or directory | Day 64 |
| Notifications | Mailer interface and implementations plus notification application service | `../../Day_69/addis-eats-api/starter/src/notifications/notifications.service.ts`, `../../Day_69/addis-eats-api/starter/mail/` | Day 65 |
| Real-time | Socket.IO order gateway, WebSocket authentication, rooms, and event emission | `../../Day_69/addis-eats-api/starter/gateway/orders.gateway.ts`, `../../Day_69/addis-eats-api/starter/gateway/ws-auth.ts`, `../../Day_69/addis-eats-api/starter/gateway/orders-gateway.module.ts`, `../../Day_69/addis-eats-api/starter/events.ts` | Day 66 |
| AI | Direct Gemini HTTP integration | `../../Day_69/addis-eats-api/starter/src/ai/ai.service.ts`; Gap: provider interface and fake implementation are missing | Day 67 |
| Jobs | BullMQ client, producer, processor, queue module, and weekly scheduler | `../../Day_69/addis-eats-api/starter/queue/`, `../../Day_69/addis-eats-api/starter/src/orders/orders.module.ts` | Day 68 |
| Tests | Unit, E2E, gateway, queue, logger, authorization, and Newman/Postman suites | `../../Day_69/addis-eats-api/starter/test/`, `../../Day_69/addis-eats-api/starter/authz-matrix.sh`, `../../Day_69/addis-eats-api/starter/postman/`, `../../Day_69/addis-eats-api/starter/package.json` | Day 69 |
