# Addis Eats - Data Fetching & SWR Strategy (DATA.md)

This document outlines the data-fetching architecture, query keys, polling intervals, cache invalidation rules, and UX optimization decisions across the Addis Eats application.

---

## 1. Query Key & Refresh Strategy Matrix

| Resource / Surface                         | Exact Query Key Pattern                                                                                            | Refresh Rule (`refreshInterval` / Invalidation)                          | `staleTime`               | Justification                                                                                                                                                                                                                             |
| :----------------------------------------- | :----------------------------------------------------------------------------------------------------------------- | :----------------------------------------------------------------------- | :------------------------ | :---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Order Status Polling**<br>`/orders/[id]` | `/api/orders/${id}`                                                                                                | `refreshInterval: 5000`<br>(Polls every 5s)<br>`revalidateOnFocus: true` | `0ms`                     | **Near-real-time updates:** Order fulfillment states (`Received` → `Preparing` → `Ready` → `Delivered`) require active status reflection without manual page refresh. A 5-second interval balances server load with timely notifications. |
| **Live Debounced Menu Search**<br>`/menu`  | `/api/menu?search=${debouncedTerm}&page=${page}`<br>_(or `null` when term is empty and no fallback query applies)_ | On debounced input change (`300ms` delay)<br>`keepPreviousData: true`    | `60000ms`<br>(1 minute)   | **Reduces API churn & prevents layout shift:** Caching search terms for 60 seconds prevents repeated requests when toggling between recent terms. Keeping previous data prevents UI flashing while typing.                                |
| **Paginated Dish Browsing**<br>`/menu`     | `/api/menu?page=${page}`                                                                                           | Triggers on pagination state change (`page` increment/decrement)         | `120000ms`<br>(2 minutes) | **Infrequently changing catalogue:** Menu items, prices, and descriptions change rarely during a single meal browsing session. A 2-minute fresh window allows instant page flipping without layout shift.                                 |

---

## 2. Null-Key Rule for Empty Search Terms

In `app/menu/SearchBox.jsx`, passing an empty string or firing requests on raw keystrokes causes excessive server requests and race conditions:

- When `searchTerm.trim() === ''`, the search query key resolves to a conditional key or returns `null` for search-only modes:
  ```javascript
  const queryKey = debouncedTerm
    ? `/api/menu?search=${encodeURIComponent(debouncedTerm)}&page=${page}`
    : `/api/menu?page=${page}`;
  ```
