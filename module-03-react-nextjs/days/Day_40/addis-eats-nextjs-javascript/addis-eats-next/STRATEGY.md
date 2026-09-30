# Routing Architecture & API Strategy: Addis Eats

## 1. Route Segment Overview

The routing layer separates public data reading, mutation endpoints, and UI views using the Next.js App Router conventions[cite: 1, 4]:

| Route Path | Type | File Location | Purpose & Behavior |
| :--- | :--- | :--- | :--- |
| `/menu` | Page (Server Component) | `app/menu/page.js` | Primary UI route; directly awaits dish records on the server without client waterfalls[cite: 4]. |
| `/api/dishes` | Route Handler (GET) | `app/api/dishes/route.js` | Public collection endpoint returning the full list of dishes as JSON. |
| `/api/dishes/[id]` | Dynamic Route Handler (GET) | `app/api/dishes/[id]/route.js` | Segmented resource endpoint; returns a single dish or an honest `404` error payload. |
| `/api/orders` | Route Handler (POST) | `app/api/orders/route.js` | Ingestion endpoint; validates payloads against `orderSchema` and returns `422` with `fieldErrors` on bad input. |

---

## 2. Dynamic Routing & Error Contract (`/api/dishes/[id]`)

### Route Resolution
* Dynamic segment handling relies on the App Router folder convention `[id]`.
* The segment parameter is resolved asynchronously inside the handler:
  ```javascript
  export async function GET(request, { params }) {
    const { id } = await params;
    // ...
  }