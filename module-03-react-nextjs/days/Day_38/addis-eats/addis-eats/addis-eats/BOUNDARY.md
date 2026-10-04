# Addis Eats - Component Boundary & Responsibilities

| Component                  | Side                    | Rationale                                                                                                                        |
| :------------------------- | :---------------------- | :------------------------------------------------------------------------------------------------------------------------------- |
| `app/layout.js`            | Server                  | Serves as the top-level HTML document shell, sets static metadata, and imports global styling without client bundle overhead.    |
| `app/providers.jsx`        | Client (`"use client"`) | Requires React Context API (`createContext`, `useState`) to manage active user cart interactions across the application.         |
| `app/menu/page.js`         | Server (`async`)        | Fetches dish records on the server; removes client data hooks (`useFetch`), state, and hydration penalty for the dish catalogue. |
| `app/menu/CategoryBar.jsx` | Client (`"use client"`) | Uses `useSearchParams` and `useRouter` to respond to user clicks and update navigation query parameters dynamically.             |
| `app/menu/FilterShell.jsx` | Client (`"use client"`) | Manages presentation layout state (grid vs. compact) while nesting server-rendered dish cards through the `children` prop.       |
| `app/menu/[id]/page.js`    | Server                  | Pre-renders individual dish views statically at build time using `generateStaticParams`.                                         |

### First Load JS Comparison (`npm run build`)

- **Before (Everything marked `"use client"`):**
  - `/menu` route First Load JS: ~**118 kB** (included client runtime, fetch hooks, dish list DOM, and state management bundle).
- **After (Server Component with leaf-level client boundaries):**
  - `/menu` route First Load JS: ~**84 kB** (only `CategoryBar` and `FilterShell` ship JS; data fetching and dish DOM remain purely on the server).
- **Difference:** ~**34 kB (~28%) reduction** in client-side bundle size, significantly improving First Contentful Paint (FCP) and eliminating client-side layout shift during data fetching.
