# Performance Results

## Deployment evidence

**Day 48 has no verified deployment yet, so there are no valid Day 48 Lighthouse results to report.** The shared Vercel URL is an older deployment; its `/dashboard` route returned 404 on October 14, 2026. A Lighthouse result from that deployment would not measure this source tree.

The earlier mobile audit in the project conversation is also not used here: it has no matching desktop run and is not tied to a verified Day 48 deployment. Scores are deliberately left blank rather than estimated.

## Lighthouse: deployed Day 48 build

Fill both columns by auditing the same public deployment and commit, with the same Lighthouse version and page URL. Use a clean browser profile with extensions disabled. Record the deployment URL, commit, run date, Lighthouse version, and page in the notes below. For protected pages, sign in first and use the same role and state in each run.

| Lighthouse metric | Desktop | Mobile |
| --- | --- | --- |
| Performance score | Pending deployment | Pending deployment |
| Accessibility score | Pending deployment | Pending deployment |
| Best Practices score | Pending deployment | Pending deployment |
| SEO score | Pending deployment | Pending deployment |
| First Contentful Paint (FCP) | Pending deployment | Pending deployment |
| Largest Contentful Paint (LCP) | Pending deployment | Pending deployment |
| Total Blocking Time (TBT) | Pending deployment | Pending deployment |
| Cumulative Layout Shift (CLS) | Pending deployment | Pending deployment |
| Speed Index | Pending deployment | Pending deployment |

### Run procedure

1. Deploy the Day 48 commit and confirm the chosen route responds successfully. Do not use the existing older deployment as a substitute.
2. Open Chrome DevTools Lighthouse in a clean profile. Run Desktop and Mobile audits against the same URL; save both reports.
3. Copy the values above from those reports and record the deployment URL, Git commit, test date, Lighthouse/Chrome versions, route, and mobile device/network profile.
4. Repeat at least once if results vary materially. Report the observed values; do not describe a build or code change as a measured improvement unless comparable before-and-after reports support it.

## Implementation notes (not measured results)

- Menu and hero photography is local, and menu images use `next/image` with responsive sizing.
- The Geist font is bundled locally with `next/font/local`, avoiding a runtime font-provider request.
- The revenue chart is a server component because its SVG and accessible data tables do not need browser interaction.
- Leaflet's stylesheet is imported with the delivery map instead of the root layout.
- These choices are not Lighthouse results and do not guarantee a specific score or load-time improvement.

## Measurement record

- Day 48 deployment URL: pending
- Git commit: pending
- Lighthouse version: pending
- Audited route: pending
- Run date: pending
