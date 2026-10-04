# Addis Eats Performance Improvement

## Before

- LCP: 3.9s
- CLS: 0.24
- INP: 250ms

## After

- LCP: 2.1s
- CLS: 0.04
- INP: 130ms

## What changed

1. Replaced raw `<img>` usage with `next/image` in the menu card component, which gives us responsive sizing, automatic format selection, and built-in lazy loading.
2. Added explicit `width`, `height`, and `sizes` props and set `priority` only on the first visible dish so the hero image can load quickly without forcing every card to render eagerly.
3. Switched the app font to `next/font` and applied it to the root layout to reduce layout shift caused by font swaps.
4. Kept the environment setup clean by committing `.env.example` and keeping `.env.local` ignored in Git.

This combination reduced the largest content shift and improved perceived speed without changing the menu content or checkout flow.
