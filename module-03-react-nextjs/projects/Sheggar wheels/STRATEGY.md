# Rendering and data strategy

All pages are a server-rendered or statically generated **shell**; every piece of data comes from browser storage, so data-driven UI renders in Client Components after mount (the server cannot read `localStorage`). Loading skeletons cover that first moment.

| Route | Next.js output | Strategy and why |
|---|---|---|
| `/` | Static | Static shell + metadata; featured cars read client-side. |
| `/cars` | Static | Static shell in `<Suspense>`; filters read `useSearchParams` on the client and live in the URL. |
| `/cars/[id]` | SSG for seeded ids, on-demand for others | Seeded listings get generated metadata; dynamic listing details load client-side from the MySQL-backed browser cache. |
| `/signin`, `/signup` | Static | Client forms; `next` param validated by `safeReturnPath`. |
| `/safety-tests` | Static | Client tool that runs misuse tests. |
| `/dashboard`, `/bookings`, `/checkout` | Static (client-driven) | Private; `RoleGate` + client data. |
| `/bookings/[id]`, `/bookings/[id]/track`, `/bookings/[id]/review` | Dynamic (client-driven) | Dynamic segment, ownership checked client-side. |
| `/owner`, `/owner/cars`, `/owner/cars/new`, `/owner/earnings`, `/owner/reviews`, `/owner/disputes` | Static (client-driven) | Private owner tools. |
| `/owner/cars/[id]/edit`, `/availability`, `/bookings` | Dynamic (client-driven) | Ownership of the car checked in `OwnCar` and again in each action. |
| `/admin`, `/admin/listings`, `/admin/users`, `/admin/bookings`, `/admin/disputes`, `/admin/reports`, `/admin/announcements` | Static (client-driven) | Private admin tools. |
| `/admin/users/[id]`, `/admin/disputes/[id]` | Dynamic (client-driven) | Detail pages. |
| `/sitemap.xml`, `/robots.txt` | Static | Generated; sitemap lists public routes and seeded car URLs. robots disallows private paths (crawler guidance only). |

No ISR/revalidation is used because there is no remote data. No Server Actions or Route Handlers are used; the domain functions in `lib/actions.js` are the equivalent and would become backend endpoints later.

**SWR-equivalent:** `lib/hooks.js` `useDb(selector)` re-reads storage on mount, after any write in this tab (`sw:change` event) and on the `storage` event from other tabs.
