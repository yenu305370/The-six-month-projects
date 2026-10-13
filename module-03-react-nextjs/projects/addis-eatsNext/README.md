# Addis Eats · Day 48

## Purpose

An Ethiopian food-ordering demo built with the Next.js App Router. Customers browse dishes, check out, and track their own orders. Staff review revenue and order activity, export a CSV, and advance kitchen order statuses. This repository is the Day 48 project source; local JSON persistence is intended for demonstration, not production orders.

## Live URL

- Previous deployment: [https://addis-eats-next-js-axoy.vercel.app](https://addis-eats-next-js-axoy.vercel.app)
- Day 48 status: **not deployed or verified**. The existing Vercel project is connected to a different repository, and its `/dashboard` returned 404 when checked on October 14, 2026. Do not treat that URL as this source's live release.

## Setup from a fresh clone

Requirements: Git, Node.js 22 LTS, and npm.

```powershell
git clone https://github.com/IBT-Qiyas-Full-Stack-Academy/sq2-yenenesh-shaka.git
Set-Location sq2-yenenesh-shaka/module-03-react-nextjs/days/Day_48/addis-eats
Copy-Item .env.example .env.local
npm ci
npm run dev
```

Open the local URL printed by Next.js (usually `http://localhost:3000`). Replace the placeholder values in `.env.local` before signing in. Run `npm run lint` and `npm run build` for code and production-build checks.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `SESSION_SECRET` | Production | Unique secret of at least 32 characters used to sign sessions. Generate one with `node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"`. |
| `ADDIS_CUSTOMER_EMAIL` / `ADDIS_CUSTOMER_PASSWORD` | Production | Configured demo customer login. Use unique production credentials. |
| `ADDIS_STAFF_EMAIL` / `ADDIS_STAFF_PASSWORD` | Production | Configured staff login. Keep staff credentials private and unique. |
| `NEXT_PUBLIC_SITE_URL` | Production | Canonical public HTTPS origin used by metadata and share links. Locally, use `http://localhost:3000`. |
| `ADDIS_EATS_DATA_DIR` | Optional | Local JSON data directory; defaults to `.addis-eats`. It does not provide durable Vercel storage. |

Never commit `.env.local`, real credentials, or `.addis-eats/` contents. Production order handling requires migration to persistent shared storage first.

## Day 48: Interaction hardening and deployment

- Menu cards use native links and buttons; their quantity and add-to-cart actions remain keyboard-operable without making the whole card a nested click target.
- Checkout uses a telephone input, disables the submit button while the server action is pending, and guards against duplicate submissions.
- Interactive controls have visible keyboard focus, and the menu quantity, cart, and checkout actions use touch-friendly target sizes.
- Copy `.env.example` to `.env.local` for local environment-specific configuration. Set production values in the hosting platform instead of committing secrets.
- Existing Vercel URL: [https://addis-eats-next-js-axoy.vercel.app](https://addis-eats-next-js-axoy.vercel.app). This is an older deployment, not a verified Day 48 release. The live `/dashboard` route returned 404 when checked on October 14, 2026.
- Day 48 deployment status: **not deployed or verified**. Do not present the existing Vercel URL as the Day 48 dashboard until the deployment steps below are complete.

### Pre-flight checklist

1. Run `npm run lint` and `npm run build`; resolve all lint and build errors.
2. With the mouse put aside, use Tab and Shift+Tab to reach every control; use Enter/Space to activate buttons and links, and Escape to dismiss open menus or dialogs.
3. Check visible focus, 44px touch targets, responsive layouts, and that no control only works on hover.
4. Place one test order, tap Place order twice quickly, and confirm only one order is created. Verify the button stays disabled while submission is pending.
5. Check the customer and staff flows, order ownership, CSV export, tracking, and empty/error states.

### Vercel environment and post-deployment checklist

#### Deploy the Day 48 project

1. In Vercel, import the GitHub repository `IBT-Qiyas-Full-Stack-Academy/sq2-yenenesh-shaka` and select the Day 48 project root: `module-03-react-nextjs/days/Day_48/addis-eats`.
2. If the repository is not listed, grant the Vercel GitHub integration access to the `IBT-Qiyas-Full-Stack-Academy` organization, then retry the import. The existing `addis-eats-next-js-axoy` Vercel project is connected to a different repository; deploying that project alone will not publish these Day 48 files.
3. Use the standard Next.js install and build settings (`npm ci` and `npm run build`).
4. Add the environment variables below in Vercel for Preview and Production. Do not commit `.env.local`, credentials, or `.addis-eats` data.
5. Deploy and open the generated deployment URL. Only assign the existing public domain after confirming it points to this Day 48 project.

Configure `SESSION_SECRET`, `ADDIS_CUSTOMER_EMAIL`, `ADDIS_CUSTOMER_PASSWORD`, `ADDIS_STAFF_EMAIL`, `ADDIS_STAFF_PASSWORD`, and `NEXT_PUBLIC_SITE_URL` for each Vercel environment. Generate a unique secret and strong, unique account credentials; never use the example or local demo passwords in production. Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin.

**Production data blocker:** Day 48 stores accounts and orders in local JSON files under `.addis-eats/`. Vercel's serverless filesystem is not durable shared storage. Do not enable real production order creation until the order and account stores have been migrated to persistent shared storage. The `.vercelignore` file is not a substitute for checking deployment contents; never upload `.addis-eats/orders.json` or secrets as deployment files.

After persistent storage is configured and deployed, verify the home and menu pages, sign-in, checkout (including a double-submit attempt), order history and tracking, staff dashboard/kitchen actions, CSV export, direct route refreshes, and mobile keyboard/touch access. Record the verified URL and check date here:

- Day 48 live URL: pending deployment and verification
- Dashboard: `/dashboard` (requires a staff session; production URL pending deployment)
- Post-deployment checks: pending

## 1. Authentication and authorization

- The demo has customer and staff roles. Local demo credentials are `user@example.com` / `password123` and `staff@example.com` / `password123`. Visitors can also create customer accounts locally.
- Sign-in creates a signed, seven-day `HttpOnly` session cookie. Production requires a `SESSION_SECRET` of at least 32 characters and configured account credentials.
- Orders, checkout, and the kitchen queue require authentication. Server layouts, pages, and actions validate the session instead of relying only on client navigation.
- Customers can see only orders owned by their account. Order details and the order status API enforce ownership.
- Staff-only kitchen actions are checked on the server. Customer order placement validates submitted dish IDs and quantities and calculates prices from the server-side catalog.
- After authentication, the app returns visitors to the protected page they originally requested.

See [AUTH.md](./AUTH.md) for the route map, authentication layers, and three threat walkthroughs. Local demo accounts are for demonstration only, not production identity management.

## 2. Data fetching: server and client

- **Server-rendered data:** protected pages read the authenticated session and retrieve the current user's orders from the order store.
- **Server actions:** sign-up, sign-in, sign-out, checkout, order cancellation, and staff status updates run on the server and validate authorization and input there.
- **Client state:** menu filters, favorites, and the persistent cart are managed in the browser. Checkout submits item IDs and quantities; the server revalidates them against the catalog.
- **Order tracking:** the signed-in customer page uses a protected server-sent event stream, with periodic polling as a fallback. Courier GPS is not available.
- **Storage:** menu catalog data is in `lib/data.js`; orders and locally registered customer accounts use JSON stores under `.addis-eats/`, accessed through `lib/db/`. This storage is intended for local development and a single persistent Node.js instance, not a horizontally scaled production deployment.

See [DATA.md](./DATA.md) for the order lifecycle and storage boundaries.

## 3. Performance

The project includes performance-oriented implementation choices, but a measured speed improvement must be established with a before-and-after run; do not claim a specific time or score without collecting that evidence.

- Local images avoid third-party image requests at runtime, and menu images use `next/image` with responsive sizing.
- The app uses `next/font` so fonts are served with the application rather than fetched by the browser from a font provider at runtime.
- Menu filters and cart interactions use client-side state to update the interface without a full-page navigation.

For the presentation, run a production build and measure the deployed production site using Lighthouse or PageSpeed Insights. Record the URL, device profile, date, and before/after results (including LCP and other reported Core Web Vitals). Compare the same pages under comparable network and device settings. A successful `npm run build` is a build check, not a performance measurement.

See [PERF.md](./PERF.md) for the deployed-build desktop/mobile results and measurement status.

See [FUTURE.md](./FUTURE.md) for deliberate scope cuts and the production work they defer.

## 4. Metadata, previews, and discovery

- The root layout defines the site title, description, keywords, Open Graph metadata, and a large Twitter card.
- The social preview features the real Doro Wat photo from `public/images/Special Doro Wat.jpg`. It is composed into the compressed `public/images/addis-eats-whatsapp-preview.jpg` image (1200 × 630) and served by `app/opengraph-image.jsx` for Open Graph and Twitter cards.
- Menu cards and dish details use Next.js `Image` for responsive food photography. Social crawlers receive the ready-to-use JPEG directly from the Open Graph route.
- `app/robots.js` and `app/sitemap.js` provide crawler discovery endpoints.
- Private order-detail pages are marked `noindex`; personalized status responses use `Cache-Control: private, no-store`.
- Set `NEXT_PUBLIC_SITE_URL` to the public HTTPS origin for production so generated metadata uses correct absolute URLs.

For WhatsApp previews, the production site and `/opengraph-image` endpoint must be publicly accessible. A Vercel deployment-specific URL may require login; use the public production domain or adjust the project's Deployment Protection settings. Social platforms may cache previews, so use their refresh/debug tools or share a new URL after changing metadata or the image.

## 5. Strategies and boundaries

### Strategies

- **Enforce trust on the server:** derive the customer or staff identity from the signed session, check order ownership for customer requests, and validate staff actions on the server.
- **Keep prices authoritative:** submit dish IDs and quantities from the cart, then look up current dishes and calculate totals from the server-side menu during checkout.
- **Use the right state location:** keep interactive menu, favorites, and cart state in the browser; render account-specific order data on the server.
- **Make the order lifecycle explicit:** allow customer cancellation only while an order is `PENDING`, and let staff advance orders through the documented status sequence.
- **Keep the demo lightweight:** use local food images, a small catalog, and file-backed order data to make the project easy to run and demonstrate.

### Boundaries and limitations

- Customer sign-up is available locally and stores salted `scrypt` password hashes in `.addis-eats/users.json`. Staff accounts are environment-configured only. Password reset is not implemented; replace the demo identity and storage systems before serving real customers.
- Orders are stored in `.addis-eats/orders.json`. The file store is for a single persistent Node.js instance; it is not durable shared storage for multi-instance or ephemeral deployments such as serverless hosting.
- Checkout records an order for payment on delivery. It does not connect to a payment gateway.
- Order tracking streams order status from the app and falls back to polling. It does not provide live courier GPS tracking.
- Performance choices are documented, but no performance improvement should be claimed without comparable before-and-after measurements.

## 6. Documentation and walkthrough

### Local setup

Follow [Setup from a fresh clone](#setup-from-a-fresh-clone) above. Before presenting, verify a production build with:

```powershell
npm run build
npm start
```

### Suggested 3-minute presentation

**Opening (20 seconds):** “Addis Eats is a Next.js food-ordering demo for Ethiopian dishes. Customers can place and track orders; staff can review revenue and manage preparation.”

**Customer journey (60 seconds):**

1. Open `/menu`, choose a dish, and show how it is added to `/cart`.
2. Complete `/checkout` with a delivery neighborhood and address. Explain that the server checks the dish IDs and quantities and calculates the total from the menu catalog.
3. Show the new order at `/orders`, then open its tracking page to show its status and approximate neighborhood map.

**Staff journey (45 seconds):**

4. Sign out and sign in with the staff demo account. Open `/admin` to show total revenue, the neighborhood revenue bar chart, the seven-day order line chart, the accessible data tables, paged order list, and CSV export.
5. Open `/kitchen` and advance the order status. `/admin/operations` is the separate operations console.

**Code walkthrough (45 seconds):**

6. Start at `actions/orders.js`: checkout validates the session and inputs, re-reads current dish prices, then calls `lib/db/orders.js` to save the order.
7. Show `app/(protected)/dashboard/page.jsx`: the server component aggregates order summaries and passes them to `RevenueChart.jsx`; the chart renders SVG plus equivalent tables.
8. Show `lib/auth.js` and `actions/auth.js`: signed sessions and role checks protect staff/customer actions. Close by explaining that JSON storage is for the local demo; production needs persistent shared storage and a new, verified deployment.

### Demo preparation

- Start the local app with `npm run dev`, then use the localhost URL printed by Next.js. If port 3000 is busy, Next.js may choose another port.
- Use local demo credentials: customer `user@example.com` / `password123`; staff `staff@example.com` / `password123`.
- Before presenting, place a sample order as the customer and verify it appears in `/orders`, `/admin`, and `/kitchen`. Sign out before switching roles.
- The staff dashboard is available at `/admin` and `/dashboard`; both require a staff session. `/admin/operations` is a separate operations page.
- The current Vercel URL is an older deployment, not a verified Day 48 release. Use the local app for this walkthrough until the Day 48 deployment checklist is completed.

### Code walkthrough map

| Feature | Main files | What to point out |
| --- | --- | --- |
| Sign-in and registration | `actions/auth.js`, `lib/auth.js`, `lib/db/users.js` | Server-side credential checks, signed cookies, salted password hashes, and customer-only registration. |
| Checkout | `actions/orders.js`, `app/(protected)/checkout/CheckoutForm.jsx` | The browser submits item IDs and quantities; the server validates them and owns price calculation. |
| Order storage and lifecycle | `lib/db/orders.js`, `app/(protected)/kitchen/KitchenQueue.jsx` | The demo JSON repository, ownership checks, cancellation rules, and allowed status transitions. |
| Dashboard | `app/(protected)/dashboard/page.jsx`, `app/(protected)/dashboard/RevenueChart.jsx`, `app/(protected)/orders/OrderTable.jsx`, `app/api/admin/dashboard/export/route.js` | Server-side aggregation, revenue and order charts, accessible chart data tables, URL-driven table pagination, and staff-protected CSV export. |
| Delivery tracking | `app/track/[id]/page.jsx`, `app/track/[id]/MapPanel.jsx`, `app/api/orders/[id]/stream/route.js` | Ownership-protected order status, neighborhood-level map, server-sent events, and polling fallback. |
| Route access | `proxy.js`, `app/(protected)/layout.jsx`, staff page/action checks | The proxy redirects missing-cookie requests; server pages, APIs, and actions validate sessions, roles, and order ownership. |

### Main project folders

- `app/` — App Router routes, layouts, and API endpoints. Route groups `(public)`, `(auth)`, and `(protected)` organize page access without changing public URLs; route-specific components stay beside their pages.
- `components/` — reusable components grouped by purpose: `layout/`, `menu/`, `cart/`, `orders/`, `seo/`, and `ui/`.
- `actions/` — server actions for authentication and order operations.
- `lib/` — session utilities, catalog data, client stores, and order persistence.
- `public/` — local images and other static assets.

### Verification commands

```powershell
npm run build
npm run lint
```

Lint checks code conventions and common mistakes; the build verifies compilation and framework checks. Neither replaces end-to-end authentication, authorization, deployment, or performance testing.
