# acceptance

- [x] `GET /api/orders` accepts status and area filters, limit (maximum 50),
      offset, and a sort field; it returns a `Page<Order>`.
- [x] `GET /api/orders/pending` is registered before `GET /api/orders/:id` and
      returns only pending orders in a `Page<Order>`.
- [x] `GET /api/restaurants/:id/orders` validates that the restaurant exists
      before returning its orders in a `Page<Order>`.
- [x] `PATCH /api/orders/:id/status` validates status against `OrderStatus`.
- [x] `DELETE /api/orders/:id` returns `204` with no body and `404` for a
      missing order.
- [x] Every collection endpoint returns
      `{ "data": T[], "total": number, "limit": number, "offset": number }`;
      `total` counts filtered results before pagination.
- [x] The order seed contains fourteen orders across four areas and five
      statuses; all twelve requests in `starter/requests-orders.http` work.
