# DATA.md

This document outlines the SWR data fetching strategies, keys, and justifications for the Addis Eats application.

---

### 1. Order Status Polling

- **Query Key:** `/api/orders/${orderId}`
- **Refresh Strategy:**
  - `refreshInterval: 5000` (polls every 5 seconds)
  - `revalidateOnFocus: true`
  - `fallbackData: initialData`
- **Justification:**
  - **Seamless First Paint:** Supplying `fallbackData` from the Server Component ensures the initial screen renders fully populated HTML with zero loading spinner flickers.
  - **Active Lifecycle Monitoring:** Food preparation and delivery transitions frequently (`Pending` -> `Preparing` -> `Out for Delivery` -> `Delivered`). Short-interval background polling synchronizes state automatically without requiring manual user reloads.

---

### 2. Debounced Menu Search

- **Query Key:** `debouncedTerm ? \`/api/menu/search?q=\${encodeURIComponent(debouncedTerm)}\` : null`
- **Refresh Strategy:**
  - 300ms debounce
  - Conditional `null` key when search input is empty
  - `keepPreviousData: true`
- **Justification:**
  - **Null Key:** Prevents useless network calls when the user hasn't typed anything or has cleared the input.
  - **Debounce (300ms):** Waits until the user pauses typing before firing, preventing API request floods and out-of-order race conditions.
  - **`keepPreviousData: true`:** Holds existing search results on screen while the new query is in-flight, preventing screen flashes between keystrokes.

---

### 3. Paginated Dish List

- **Query Key:** `/api/menu?page=${page}&limit=${pageSize}`
- **Refresh Strategy:**
  - `keepPreviousData: true`
  - Default SWR client-side page caching
- **Justification:**
  - **Distinct Query Keys:** Appending the page number into the URL key ensures every visited page is cached independently in memory for instant previous/next page navigation.
  - **Smooth Navigation:** Setting `keepPreviousData: true` keeps page $N$ visible until page $N+1$ arrives, avoiding blank layout collapse during pagination switches.
