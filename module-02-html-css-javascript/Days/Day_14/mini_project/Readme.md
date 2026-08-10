Ethio Connect — Training Template

A fictional telecom-portal webpage template used for practicing HTML/CSS separation. Not affiliated with, or a copy of, any real company.

Files

- `index.html` — page markup and structure
- `styles.css` — all styling, layout, and animations

Setup

1. Keep both files in the same folder.
2. `index.html` links to the stylesheet via:
   ```html
   <link rel="stylesheet" href="styles.css" />
   ```
3. Open `index.html` in a browser — no build step or server required.

Structure

The page has five sections, linked via in-page anchors in the nav bar:

| Section          | Anchor      | Purpose                                  |
| ---------------- | ----------- | ---------------------------------------- |
| Home             | `#home`     | Hero banner + quick eSIM purchase widget |
| eSIM Direct      | `#esim`     | eSIM package selection form              |
| Self-Care Portal | `#selfcare` | Mock account dashboard (usage, actions)  |
| Network Map      | `#coverage` | Coverage lookup placeholder              |
| Wallet Hub       | `#wallet`   | Mock digital wallet dashboard            |

CSS notes

- Theming is centralized in `:root` CSS variables (`--primary`, `--secondary`, `--dark`, etc.) — change these to re-theme the whole page.
- Layout uses CSS Grid (`.hero-container`, `.main-container`, `.usage-grid`, `.quick-actions`) with a single breakpoint at `900px` for mobile stacking.
- Animations (`fadeInUp`, `fadeInDown`, `float`, `progressFill`, `pulseGlow`) are defined as keyframes near the top of the stylesheet.

Important — this is a template, not a real product

- All data (subscriber name, phone number, balances, usage) is placeholder/mock content.
- Forms are non-functional (no backend, no real submission handling).
- This exists for learning purposes: practicing HTML/CSS file separation, layout with Grid, CSS variables for theming, etc. It should not be deployed as, or mistaken for, a live service.
