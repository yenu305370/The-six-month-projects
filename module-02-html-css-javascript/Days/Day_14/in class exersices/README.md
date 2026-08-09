<<<<<<< HEAD
# Habesha Eatery

A single-page restaurant website for Habesha Eatery, an Ethiopian restaurant located in Bole Sub-City, Addis Ababa. The site presents the menu, restaurant story, location/hours, and a table reservation form, styled with a light gold and slate color theme.

## Project Structure

```
Day_14/
└── in class exercises/
    ├── index.html      # Main page markup
    └── styles.css      # All styling (theme, layout, components, responsive rules)
```

## Sections

- **Header / Nav** — Sticky header with links to Home, Menu, About, Location, Contact, and a "Reserve" button that opens the booking modal.
- **Hero** — Golden welcome banner introducing the restaurant.
- **Menu** — Two-column layout:
  - _Vegetarian Dishes_: Vegetarian Platter, Mesob (family-size feast, enlarged card).
  - _Main Dishes_: Doro Wat, Kitfo, plus a Beef Tibs / Firfir sub-grid pair, and a complimentary teff injera notice banner.
  - Filter tabs (All / Mains / Vegetarian) sit above the menu.
  - Each dish card has a zoomable image intended to open in a lightbox.
- **About** — Short restaurant story/mission blurb.
- **Location & Hours** — Address, phone number, opening hours table, and an embedded Google Map.
- **Footer / Contact** — Copyright and quick links back to key sections.
- **Reservation Modal** — Form to book a table (name, guest count, date, time, dining slot).
- **Image Lightbox** — Container for enlarging dish photos on click.

## Interactivity Note

This project is **HTML and CSS only** — no JavaScript. As a result, the following controls are present in the markup for structure/styling but are not functional without JS:

- Reserve modal (`#openReserveModal`, `#closeReserveModal`, `#reserveModal`) — will not open or close on click.
- Reservation form (`#reservationForm`) — submits with default browser behavior (page reload), no validation or confirmation.
- Menu filter tabs (`.filter-btn`, `[data-filter]`) — buttons are styled but do not filter dish cards.
- Image lightbox (`.zoomable-img`, `#lightbox`, `#lightboxImg`, `#lightboxClose`) — clicking a dish image will not enlarge it.

## Images

Most dish photos are pulled from Wikimedia Commons via `Special:FilePath` URLs. One image, `mesob.jpg`, is referenced as a local file and must be supplied in the project root (not currently included).

## Setup

1. Place `index.html` and `styles.css` in `Day_14/in class exercises/`.
2. Add the local `mesob.jpg` image to the same directory.
3. Open `index.html` in a browser, or serve the folder with any static file server.

## Notes

- Fully responsive: menu columns stack under 900px, dish cards stack under 550px, sub-grid pairs stack under 600px.
- Color theme is driven by CSS custom properties defined in `:root` in `styles.css` (easy to retheme by changing the `--gold-*` and `--bg-*` variables).
=======
# Habesha Eatery

A single-page restaurant website for Habesha Eatery, an Ethiopian restaurant located in Bole Sub-City, Addis Ababa. The site presents the menu, restaurant story, location/hours, and a table reservation form, styled with a light gold and slate color theme.

## Project Structure

```
Day_14/
└── in class exercises/
    ├── index.html      # Main page markup
    └── styles.css      # All styling (theme, layout, components, responsive rules)
```

## Sections

- **Header / Nav** — Sticky header with links to Home, Menu, About, Location, Contact, and a "Reserve" button that opens the booking modal.
- **Hero** — Golden welcome banner introducing the restaurant.
- **Menu** — Two-column layout:
  - *Vegetarian Dishes*: Vegetarian Platter, Mesob (family-size feast, enlarged card).
  - *Main Dishes*: Doro Wat, Kitfo, plus a Beef Tibs / Firfir sub-grid pair, and a complimentary teff injera notice banner.
  - Filter tabs (All / Mains / Vegetarian) sit above the menu.
  - Each dish card has a zoomable image intended to open in a lightbox.
- **About** — Short restaurant story/mission blurb.
- **Location & Hours** — Address, phone number, opening hours table, and an embedded Google Map.
- **Footer / Contact** — Copyright and quick links back to key sections.
- **Reservation Modal** — Form to book a table (name, guest count, date, time, dining slot).
- **Image Lightbox** — Container for enlarging dish photos on click.

## Interactivity Note

This project is **HTML and CSS only** — no JavaScript. As a result, the following controls are present in the markup for structure/styling but are not functional without JS:

- Reserve modal (`#openReserveModal`, `#closeReserveModal`, `#reserveModal`) — will not open or close on click.
- Reservation form (`#reservationForm`) — submits with default browser behavior (page reload), no validation or confirmation.
- Menu filter tabs (`.filter-btn`, `[data-filter]`) — buttons are styled but do not filter dish cards.
- Image lightbox (`.zoomable-img`, `#lightbox`, `#lightboxImg`, `#lightboxClose`) — clicking a dish image will not enlarge it.

## Images

Most dish photos are pulled from Wikimedia Commons via `Special:FilePath` URLs. One image, `mesob.jpg`, is referenced as a local file and must be supplied in the project root (not currently included).

## Setup

1. Place `index.html` and `styles.css` in `Day_14/in class exercises/`.
2. Add the local `mesob.jpg` image to the same directory.
3. Open `index.html` in a browser, or serve the folder with any static file server.

## Notes

- Fully responsive: menu columns stack under 900px, dish cards stack under 550px, sub-grid pairs stack under 600px.
- Color theme is driven by CSS custom properties defined in `:root` in `styles.css` (easy to retheme by changing the `--gold-*` and `--bg-*` variables).
>>>>>>> 03a65f3f0a23dee210f64629278560e6c7969c69
