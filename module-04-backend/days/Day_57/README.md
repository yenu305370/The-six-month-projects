# Acceptance

- [x] `GET /api/restaurants` returns `404`; `GET /api/v1/restaurants` returns `200`.
- [x] Every successful `POST` returns `201` and a `Location` header.
- [x] Repeating `DELETE /api/v1/orders/:id` returns `204` both times with no body.
- [x] `GET /api/v1/orders?sort=-totalSantim` orders results by total descending.
- [x] Comma-separated `status`, `area`, and `restaurantId` filters work.
- [x] `GET /api/v1/orders?fields=id,name` returns only those properties per order and a smaller response.
- [x] The nine URI naming rules are audited in `starter/audit-checklist.md`; renamed routes have reasons recorded.
- [x] `docs/api-standard.md` documents the API and matches its behavior.
