# DATA.md - Data Fetching and Persistence

## Current app behavior

| Feature | Implementation | Important behavior |
| --- | --- | --- |
| Menu catalogue | `lib/data.js`, rendered by the menu route | Menu dishes and their local image paths are seeded in code. |
| Live menu search | `app/(public)/menu/page.jsx`, `components/MenuSearch.jsx`, `lib/hooks/useDebounce.js` | Search is debounced in the browser and filters dish names/descriptions. |
| Cart | `lib/cartStore.js` | Zustand persists the cart in browser local storage; item quantities are capped at 20. |
| Order creation | `actions/orders.js` | Server validates the session, address, phone, dish IDs, and quantities. It looks up prices from the server menu rather than trusting browser-submitted prices. |
| Order history and tracking | `lib/db/orders.js`, protected order pages, `app/api/orders/[id]/route.js` | Orders are scoped to the verified session ID; status starts as `PENDING` and is polled every five seconds. |
| Favorites | `lib/favoriteStore.js` | Favorites are stored in browser local storage and are not synced between accounts or devices. |

## Order-store limitation

For this project demo, order records are stored as JSON under `.addis-eats/orders.json`. The directory is ignored by Git and can be relocated with `ADDIS_EATS_DATA_DIR`. Seed orders are written there the first time the store is used.

This local-file store is suitable only for a single persistent Node.js instance. It is not a multi-instance database and must be replaced with a transactional database before deploying a real ordering service. Payment is not processed by this demo; checkout records an order and displays that payment is collected on delivery.

## Polling behavior

The order detail page sends an authenticated request to `/api/orders/[id]` every five seconds. The initial status is supplied by the server, so the status UI renders immediately. The API verifies ownership before returning status. Polling reports temporary request errors and retries on its next interval.
