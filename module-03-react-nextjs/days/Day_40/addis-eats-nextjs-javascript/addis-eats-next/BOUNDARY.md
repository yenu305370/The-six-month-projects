# Component Boundary Analysis: Addis Eats

| Component                     | Side       | Justification                                                                                                                                                                   |
| :---------------------------- | :--------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `app/menu/page.js`            | **Server** | Directly awaits data from the data source without transferring database drivers or request overhead to the browser. Eliminates `useFetch`, loading spinners, and layout shifts. |
| `app/menu/FilterShell.jsx`    | **Client** | Holds UI state for filtering categories while receiving static/server markup as `children`. This prevents the entire dish list from falling into the client bundle.             |
| `app/menu/CategoryBar.jsx`    | **Client** | Manages interactive tab switching, active highlight styling, and click events.                                                                                                  |
| `app/menu/DishCardAction.jsx` | **Client** | Pushes the client boundary to the smallest interactive leaf to connect to the React Context (`useCart`) and dispatch actions.                                                   |
| `app/providers.jsx`           | **Client** | React Context (`createContext`, `useState`) requires browser runtime execution. Isolated into its own file so the parent `layout.js` remains a server component.                |

---

### Bundle Measurement Comparison (`npm run build`)

- **Before (Everything marked with `"use client"`):**
  - `First Load JS shared by all`: ~85 kB - 95 kB
  - Route `/menu`: Full dish array parsing logic, `useFetch` state hooks, and presentation markup bundled into client JavaScript.
- **After (Server-first with isolated interactive leaves):**
  - Route `/menu`: Dish data and static markup are rendered to HTML on the server.
  - Only the event listeners (`CategoryBar` and `DishCardAction`) and React Context runtime are shipped to the browser.
  - **Result**: Measurably lower First Load JS for `/menu`, faster Time to Interactive (TTI), and zero client waterfall requests.
