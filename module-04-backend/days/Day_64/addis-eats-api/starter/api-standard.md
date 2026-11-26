# Order authorization responses

An authenticated request that fails a route-level role rule receives
`403 Forbidden`. For order-specific reads and actions, the API returns
`404 Not Found` when the order does not exist or is not visible/actionable to
the caller. This conceals whether another customer's order exists.

`GET /api/v1/orders` is scoped to the caller before filters, sorting,
pagination, and the total count are calculated. Staff can view the complete
collection.

## Security responses

Error responses use `statusCode`, `message`, `path`, `timestamp`, and
`requestId`; stack traces are never returned. Throttled requests use HTTP 429
and include `Retry-After` and `X-Request-Id`. Requests exceeding the 16 KiB
body limit use HTTP 413 in the same error shape.
