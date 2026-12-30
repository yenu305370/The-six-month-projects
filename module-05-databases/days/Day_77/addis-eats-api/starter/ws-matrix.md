# Orders WebSocket matrix

Start the API with `SEED_USER_PASSWORD` set, log in through
`POST /api/v1/auth/login`, then open `http://localhost:3000/live.html`. Use the
returned access tokens in the matching panes. Order 1001 belongs to Almaz;
order 1002 is Dawit's Dinner and belongs to Dawit.

| # | Scenario | Expected behaviour |
|---|---|---|
| 1 | Connect without a token | Namespace connection is closed by the server; no room is joined. |
| 2 | Connect with an expired, malformed, refresh, or invalidly signed token | Server closes the socket and logs the rejected connection without logging the token. |
| 3 | Almaz requests `watchOrder` for order 1002 | Request is denied with `Order not found or unavailable.`; Almaz receives no updates for that order. |
| 4 | Almaz requests `watchOrder` for an unknown order ID | Same denial as scenario 3; existence is not disclosed. |
| 5 | Almaz watches order 1001 while the restaurant patches its status | `order.status.changed` arrives in Almaz's pane without a page refresh. |
| 6 | A restaurant account connects | It joins `user:{id}` and `restaurant:{id}`; no order room is joined automatically. |
| 7 | A customer connects and changes `orderId` after disconnecting | The new connection re-authenticates, then the client requests the order room and re-fetches its current REST state. |
| 8 | Two authenticated users watch different orders while a status changes | Only sockets in the changed order's room receive the event. |

`npm run test:ws` runs the automated socket checks for token rejection,
cross-account denial, status delivery, and restaurant-room isolation.

## Dish update demonstration

1. Start the API with `SEED_USER_PASSWORD` set and open `/dish-live.html` in
   two separate browser profiles.
2. Log in to the first profile as `restaurant@example.test`, use dish ID `1`,
   and connect to the room. Log in to the second as
   `restaurant2@example.test`, use dish ID `3`, and connect.
3. Change the dish name from the first profile. Its page receives
   `dish.updated`; the second profile receives no event. Repeat from the
   second profile to verify the opposite direction.

The socket receives `restaurant:ready` only after it joins its authenticated
restaurant room. Tokens stay in page memory and are not written to local
storage.
