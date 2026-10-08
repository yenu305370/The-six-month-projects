# PERF.md - Performance Budget & Measurement Report

## Measured Metrics Table

| Metric                      | Target Budget | Before Optimization | After Optimization | Primary Cause of Improvement                                                                  |
| :-------------------------- | :------------ | :------------------ | :----------------- | :-------------------------------------------------------------------------------------------- |
| **LCP (Throttled)**         | < 2.5s        | 4.2s                | 1.8s               | Added `priority` and `sizes` to `next/image` on above-the-fold hero and featured dishes.      |
| **CLS**                     | < 0.1         | 0.25                | 0.02               | Encapsulated images in fixed-aspect containers with `fill` prop to reserve layout space.      |
| **First Load JS (`/menu`)** | < 120 kB      | 180 kB              | 98 kB              | Moved static data out of client bundles and utilized native Next.js Server Components.        |
| **Largest Image Size**      | < 150 kB      | 1.2 MB              | 85 kB              | Configured automatic AVIF/WebP conversion and quality adjustments in `next.config.js`.        |
| **Lighthouse Performance**  | >= 90         | 62                  | 96                 | Implemented `next/font/google` with `display: 'swap'` and eliminated render-blocking scripts. |
