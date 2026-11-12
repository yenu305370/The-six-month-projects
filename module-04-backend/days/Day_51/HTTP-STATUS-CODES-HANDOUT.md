# HTTP status codes — quick handout

Use the status code that best describes the outcome of the request. This is a practical summary, not a copy of slide 18: the slide and the Day 51 reading sheet were not present in the workspace.

| Class | Meaning | Common codes |
|---|---|---|
| **2xx** | The request succeeded. | **200 OK** — request succeeded; **201 Created** — a resource was created; **202 Accepted** — queued for later processing; **204 No Content** — succeeded with no response body. |
| **3xx** | The client must use cached data or follow another location. | **301 Moved Permanently** — the resource has a permanent new URL; **304 Not Modified** — a cached representation is still valid. |
| **4xx** | The request cannot be fulfilled as sent. | **400 Bad Request** — malformed/invalid request; **401 Unauthorized** — authentication is needed or invalid; **403 Forbidden** — the caller is not allowed; **404 Not Found** — route or resource is absent; **405 Method Not Allowed** — method is unsupported for the route; **409 Conflict** — request conflicts with current state; **415 Unsupported Media Type** — request format is unsupported; **422 Unprocessable Content** — content is understood but fails validation; **429 Too Many Requests** — rate limit exceeded. |
| **5xx** | The server or an upstream dependency failed. | **500 Internal Server Error** — unexpected server failure; **502 Bad Gateway** — invalid upstream response; **503 Service Unavailable** — temporarily unable to handle the request. |

## Choosing between common success codes

- **200**: return a representation or confirm a successful operation.
- **201**: a new resource was created; include its identifier and, when practical, a `Location` header.
- **204**: the operation succeeded and there is intentionally no response body.

## Quick check

If `GET /posts/999999` reaches the API but that post does not exist, **404** is more precise than **500**: the request was valid, and the server did not crash.

Reference: [MDN — HTTP response status codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status)
