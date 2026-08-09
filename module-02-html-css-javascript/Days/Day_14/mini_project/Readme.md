# Layout Notes

**Inspired by:** ethiotelecom.et (Ethio Telecom homepage) — a national telecom
provider's marketing site with a top navigation bar, a promotional hero, a
quick-links rail, service/package listings, and a broad footer.

This build does **not** copy the site pixel-for-pixel. It recreates the same
_regions_ and information hierarchy with original placeholder copy, a custom
color/type system, and modern CSS (Grid + Flexbox) instead of the source
site's markup.

## Pages

Each navbar link is a real page, not an anchor. All five share the same
header/sidebar/footer shell (duplicated per file, since this is a static
site with no build step) and the same `style.css`:

| File            | Nav link | Main content                                             |
| --------------- | -------- | -------------------------------------------------------- |
| `index.html`    | Home     | Hero banner only (kept separate from the other sections) |
| `services.html` | Services | Services row + "Why Meleket" row                         |
| `packages.html` | Packages | The responsive Packages/Offers card grid                 |
| `support.html`  | Support  | Help topics + contact-channel cards                      |
| `about.html`    | About    | Company blurb, stats panel, mission/vision/values        |

The active page's nav link gets an `.is-active` underline style.

## Grid area → page region mapping

The page skeleton (`.page`) is a CSS Grid with `grid-template-areas`:

```
"header  header"
"sidebar main"
"footer  footer"
```

| Grid area | Maps to                                     | Notes                                                          |
| --------- | ------------------------------------------- | -------------------------------------------------------------- |
| `header`  | Site header + navbar                        | Sticky at top; Flexbox navbar (logo, links, toolbar) inside it |
| `sidebar` | "Quick Links" rail                          | Sticky underneath the header while `main` scrolls past it      |
| `main`    | Hero banner, Services, Packages (card grid) | Everything a visitor scrolls through                           |
| `footer`  | Site footer                                 | Spans full width under both columns                            |

Inside `main`:

- **Hero banner** — a row of stat cards (coverage %, subscribers, sites) built
  with Flexbox (`flex-wrap`), plus an absolutely-positioned "LIVE" network
  status badge anchored to the hero's relative container.
- **Services section** — a Flexbox row of service highlights (Mobile,
  Internet, telebirr, Fixed Line).
- **Packages section** — the responsive card grid, `grid-template-columns:
repeat(auto-fit, minmax(240px, 1fr))`, each card with an absolutely
  positioned "New" tag anchored to the card.

## Responsive behavior

A single media query at `max-width: 768px` collapses `.page` to one column
(`grid-template-areas: "header" "sidebar" "main" "footer"`), stacks the
navbar, and lets the card grids naturally reflow via `auto-fit`.
