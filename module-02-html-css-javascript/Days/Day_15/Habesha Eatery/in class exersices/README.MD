Habesha Eatery — static site

A single-page marketing site for a fictional Ethiopian restaurant in Bole,
Addis Ababa. Static HTML + CSS only — no JavaScript, no build step.

Files

- index.html — all six sections in one page
- styles.css — mobile-first styles, two breakpoints (768px, 1024px)

Sections (in order)

1. Nav — sticky, Flexbox, logo left / links right
2. Hero — fluid clamp() heading, one primary + one ghost CTA
3. About — story copy + illustrated mesob basket, stacks on mobile
4. Menu — grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))`,
   reflows 1 → 2 → 3 columns as the viewport widens, hover lift on each card
5. Reservation form — labelled inputs, native HTML validation
   (required, pattern, minlength, valid/invalid border color — no JS)
6. Footer — Bole address, phone, email, hours

Design notes

- Signature motif: a repeating diamond "tibeb" band (inspired by Ethiopian
  woven textile borders), used as a hairline divider under the hero and
  above the footer.
- Type: Fraunces (display) + Work Sans (body) + Space Mono (prices, labels,
  eyebrows — reads like a menu / receipt).
- Color: coffee-brown anchors the header/hero/footer, warm cream carries the
  content sections, gold and brick-clay are the two accents.

Self-check

- [x] Viewport meta tag present
- [x] Works unstyled-first / mobile-first CSS (single column base)
- [x] `min-width: 768px` and min-width: 1024px` breakpoints for layout
      (about grid, reservation form row, footer columns)
- [x] Menu grid uses auto-fit so it reflows independently of the
      breakpoints above
- [x] Hover transition (translateY + scale) on each dish card
- [x] Motion wrapped in a `prefers-reduced-motion` guard (global, in
      `styles.css`)
- [x] Checked from 360px (small phone) up to 1280px (laptop)
- [x] Visible `:focus-visible` states on links, buttons, and form fields
- [x] No JavaScript anywhere in the page
      Deploy to GitHub Pages

```bash
git init
git add .
git commit -m "Habesha Eatery static site"
git branch -M main
git remote add origin <your-repo-url>
git push -u origin main
```

Then in the repo: **Settings → Pages → Deploy from a branch → main / root**.
