# API naming audit

The audit covers every route in the Day 57 API against each naming rule.

| # | Naming rule | Audit result |
|---|---|---|
| 1 | Use plural nouns for collection resources. | Pass: `/dishes`, `/orders`, and `/restaurants` are plural collections. |
| 2 | Use nouns rather than action verbs in URI paths. | Pass after renaming `GET /orders/pending` to `GET /orders?status=pending`; HTTP methods express actions. |
| 3 | Use lowercase path segments. | Pass: every literal path segment is lowercase. |
| 4 | Use kebab-case for multiword path segments. | Pass: there are no multiword literal path segments. |
| 5 | Use the same resource name for collections and members. | Pass: member routes append an identifier to the collection name. |
| 6 | Put a resource identifier in its own path segment. | Pass: member paths use `/:id`. |
| 7 | Nest related resources only beneath their parent identifier. | Pass: restaurant orders use `/restaurants/:id/orders`. |
| 8 | Keep resource nesting shallow (at most two resource levels below `/api/v1`). | Pass: restaurant orders use only two resource levels. |
| 9 | Omit trailing slashes and file extensions. | Pass: route declarations use neither. |

Two routes were renamed to satisfy the naming rules:

- `GET /api/v1/orders/pending` became `GET /api/v1/orders?status=pending` because pending orders are a filtered collection, not a separate resource.
- `PATCH /api/v1/orders/:id/status` became `PATCH /api/v1/orders/:id` because the HTTP method and request body update the order resource without an action-shaped path.
