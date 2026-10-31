# Server / Client boundary

Browser storage and interactive UI only exist in the browser, so almost every component is a Client Component (`'use client'`).

**Server Components**
- `app/layout.js` (fonts, global metadata), group `layout.js` files (metadata, compose client gates)
- Public `page.js` files that only set metadata and render a client component: `/`, `/cars`, `/cars/[id]`, `/signin`, `/signup`, `/safety-tests`
- `robots.js`, `sitemap.js`, `not-found.js`
- `/cars/[id]` uses seeded records for generated metadata and parameters; dynamic listings use generic metadata.

**Client Components**
- `Providers`, `SiteHeader`, `Banners`, `RoleGate`, `SubNav`, `OwnCar` (session and storage)
- `Catalogue`, `CarDetail`, `HomeSections`, `SignInForm`, `SignUpForm`, `CarForm`, `BookingActions`, `DisputeForm` (forms, filters, state)
- `Calendar`, `MapView`/`CarMap` (Leaflet, loaded with `dynamic(..., { ssr: false })`), `Charts` (Recharts)
- All pages under `(renter)`, `(owner)` and `(admin)` (`'use client'`, `useParams`, storage reads)
- `app/error.js` (required to be client)

**Plain modules** (`lib/*`) have no React and touch `window` only inside functions, so they are safe to import anywhere but only useful in the browser.
