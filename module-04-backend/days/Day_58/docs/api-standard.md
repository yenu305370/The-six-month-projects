# Naming

Use lowercase plural nouns for collections (`/dishes`, `/orders`, `/restaurants`), append a resource identifier for a member, and nest related resources only under their parent identifier. Use lowercase path segments, kebab-case for multiword segments, and no trailing slash, extension, or action verb in a path. Keep nesting to two resource levels or fewer.

The route audit is recorded in [`../starter/audit-checklist.md`](../starter/audit-checklist.md).

Two routes were renamed:

- `GET /api/v1/orders/pending` became `GET /api/v1/orders?status=pending` because pending orders are a filtered collection, not a separate resource.
- `PATCH /api/v1/orders/:id/status` became `PATCH /api/v1/orders/:id` because the HTTP method and request body update the order resource without an action-shaped path.

# Versioning

All API routes use URI versioning with default version `1`: `/api/v1/{resource}`. The unversioned `/api/{resource}` paths are not aliases and return `404`. The informational root route remains at `/`.

# Methods

| Method | Use |
|---|---|
| `GET` | Read a collection or a single resource; it does not mutate data. |
| `POST` | Create a resource in a collection. |
| `PATCH` | Partially update a resource; order status is supplied in the request body. |
| `DELETE` | Remove a resource; repeating the request has the same result. |

Canonical routes:

| Method | Path |
|---|---|
| `GET` | `/api/v1/dishes` |
| `GET` | `/api/v1/dishes/:id` |
| `POST` | `/api/v1/dishes` |
| `GET` | `/api/v1/orders` |
| `GET` | `/api/v1/orders/:id` |
| `POST` | `/api/v1/orders` |
| `PATCH` | `/api/v1/orders/:id` |
| `DELETE` | `/api/v1/orders/:id` |
| `GET` | `/api/v1/restaurants` |
| `GET` | `/api/v1/restaurants/:id` |
| `GET` | `/api/v1/restaurants/:id/orders` |

# Response Shapes

Single-resource reads, creates, and updates return the resource JSON object. Collection endpoints return `{ "data": [...], "total": number, "limit": number, "offset": number }`; `total` is counted after filtering and before pagination. `?fields=id,name` selects only the requested fields in each collection item without changing the page metadata. Successful creates return the created resource and a `Location` header with its versioned resource URI. A `204` response has no body.

# Query Controls

| Parameter | Meaning |
|---|---|
| `sort` | Sort by `id`, `name`, or `totalSantim`; prefix the field with `-` for descending order (for example `sort=-totalSantim`). |
| `status` | Filter orders by one or more comma-separated statuses (for example `status=pending,preparing`). |
| `area` | Filter orders by one or more comma-separated areas (for example `area=Bole,Kirkos`). |
| `restaurantId` | Filter dishes by one or more comma-separated restaurant IDs. |
| `limit` | Page size from 1 to 50; defaults to 10 for orders and 50 for dishes and restaurants. |
| `offset` | Number of filtered items to skip; defaults to 0. |
| `fields` | Comma-separated order properties to include, selected from `id,name,phone,dish,area,totalSantim,status`. |

Reserved query names are `sort`, `status`, `area`, `restaurantId`, `limit`, `offset`, and `fields`. They must not be reused for new filter dimensions; add new filters under distinct names.

# Status Codes

Errors use one JSON shape at every status: `{ "statusCode": number, "message": string, "path": string, "timestamp": string, "requestId": string }`. Validation messages include nested property paths such as `lines.0.dishId`; unexpected server errors return a generic message and never include a stack trace. Send an `X-Request-Id` header to correlate a request, or use the generated ID in the response.

| Code | Meaning |
|---|---|
| `200 OK` | Successful read or update. |
| `201 Created` | Successful create; includes `Location`. |
| `204 No Content` | Successful delete, including a repeated delete; has no body. |
| `400 Bad Request` | Invalid request body or query parameter. |
| `409 Conflict` | A restaurant is not accepting orders or an order status transition is not allowed. |
| `404 Not Found` | Unknown resource or an unversioned API path. |

# Order Creation

Create an order with `customer`, `area`, `restaurantId`, one or more `lines` (`dishId` and positive whole-number `quantity`), and `paymentMethod` (`cash` or `telebirr`). The server looks up the restaurant and dishes, checks that the restaurant accepts orders and that every dish belongs to it, then calculates each line total and `totalSantim` from server-owned dish prices. Clients must not send `totalSantim`. For `telebirr`, provide `teleBirrPhone` in Ethiopian mobile format (`09XXXXXXXX` or `+2519XXXXXXXX`). Order lines are validated as nested DTOs and errors identify the full line path.

The cross-field payment rule is attached to `teleBirrPhone`: it is the field a customer can correct when choosing TeleBirr without supplying a usable phone number.
