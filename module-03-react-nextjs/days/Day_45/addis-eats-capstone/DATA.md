# DATA.md - Data Fetching & Boundary Strategies

## Query Strategy Table

| Data / Feature        | Boundary Layer   | Strategy        | Key / Refresh Rule          | Reasoning & Technical Justification                                                                                 |
| :-------------------- | :--------------- | :-------------- | :-------------------------- | :------------------------------------------------------------------------------------------------------------------ |
| **Menu Catalog**      | Server Component | ISR / SSR       | `revalidate: 3600`          | Publicly indexable for SEO; pre-renders catalog HTML on server while allowing automatic background updates.         |
| **Menu Search**       | Client Component | Debounced Input | `q` SearchParam (250ms)     | Triggers input state updates without re-fetching full HTML; passes search params via URL.                           |
| **Order History**     | Server Component | Dynamic SSR     | Scoped to `session.id`      | Private user records; fetched dynamically per request strictly filtering by the authenticated user ID.              |
| **Live Order Status** | Client Component | Seeded Polling  | 5s Interval (`setInterval`) | Initial status rendered on the server to avoid loading spinners on arrival; client polls `/api/orders/[id]/status`. |
| **Cart Store**        | Client Component | Browser State   | `localStorage`              | Shopping cart state lives entirely in the browser until checkout execution.                                         |
