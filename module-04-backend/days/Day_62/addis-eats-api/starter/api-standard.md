# Order authorization responses

An authenticated request that fails a route-level role rule receives
`403 Forbidden`. For order-specific reads and actions, the API returns
`404 Not Found` when the order does not exist or is not visible/actionable to
the caller. This conceals whether another customer's order exists.

`GET /api/v1/orders` is scoped to the caller before filters, sorting,
pagination, and the total count are calculated. Staff can view the complete
collection.
