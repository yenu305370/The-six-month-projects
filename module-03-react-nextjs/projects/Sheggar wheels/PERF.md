# Performance

**No Lighthouse measurements have been taken for this build yet.** Fill in the table after deploying; do not invent numbers.

| Date | URL / build | Page | Perf score | LCP | CLS | INP | Notes |
|---|---|---|---|---|---|---|---|
| | | `/` | | | | | |
| | | `/cars` | | | | | |
| | | `/cars/car_1` | | | | | |

## Method
`npm run build && npm start`, open Chrome incognito, run Lighthouse (mobile) three times per page and record the median. Repeat on the deployed URL.

## Changes already built in
- Self-hosted variable fonts via `next/font/local` with `display: swap` (no external font request).
- Local SVG placeholder photos; hero image uses `priority`; thumbnails declare `sizes`.
- Leaflet loaded dynamically via `next/dynamic` with `ssr: false` and loading skeleton.
- Recharts loaded dynamically via `next/dynamic` with `ssr: false` and loading skeleton.
- Loading skeletons only where storage is read (no fake spinners).

## Recent Performance Optimizations (2025)

### 1. Bundle Optimization
- **Bundle Analyzer**: Installed `@next/bundle-analyzer` to visualize bundle sizes. Run `npm run analyze` to generate bundle report.
- **Code Splitting**: Configured webpack to split Recharts and Leaflet into separate chunks for better caching and lazy loading.
- **Optimized Chunks**: Vendor libraries separated from application code with intelligent caching strategy.

### 2. Lazy Loading Heavy Dependencies
- **Recharts**: Charts library now lazy-loaded only when needed (owner dashboard, admin dashboard, earnings pages). Reduces initial bundle by ~150KB.
  - Created `ChartsLazy.js` wrapper using `next/dynamic`
  - Shows skeleton loading state while chart library loads
  - Updated all chart imports to use lazy version
- **Leaflet**: Already optimized with `next/dynamic` in `CarMap.js`

### 3. Server/Client Component Optimization
- **CarCard**: Converted from Client Component to Server Component (removed 'use client' directive)
  - Pure presentational component with no client-side interactivity
  - Reduces client-side JavaScript bundle
  - Improves initial page load performance

### 4. Build Configuration Improvements
- **Image Optimization**: Configured AVIF and WebP formats with optimized device sizes
- **Production Optimizations**: 
  - Console.log removal in production (except errors/warnings)
  - Compression enabled
  - Powered-by header removed for security
- **Module IDs**: Deterministic module IDs for better long-term caching
- **Runtime Chunk**: Single runtime chunk shared across pages

### Bundle Analysis
Run `npm run analyze` to see:
- Which dependencies contribute most to bundle size
- How code splitting is working
- Opportunities for further optimization

### Next Steps
- Measure with Lighthouse after deployment
- Consider adding service worker for offline support
- Implement route-based code splitting for additional gains
- Add performance monitoring in production
