# Habesha Eatery — Mini-Site

A two-page, accessible mini-site for a fictional Addis Ababa restaurant, built with semantic HTML only.

## How to open the site

1. Clone or download this repository.
2. Open `index.html` in any browser — no build step or server required.
3. Use the top nav to move to `contact.html` and back.

Both pages share the same `style.css`, so keep all three files in the same folder.

## Pages

- **`index.html`** — Reservations: booking form, ETB-priced menu table, and a media block (dish photo + map).
- **`contact.html`** — Contact: message form and an opening-hours table.

## Accessibility features implemented

**Structure & navigation**

- Each page uses one `<h1>`, with `<h2>` section headings nested below it in order — no skipped levels.
- Semantic landmarks throughout: `<header>`, `<nav>`, `<main>`, `<section>`, `<footer>` — no generic `<div>` standing in for interactive or structural elements.
- The shared `<nav>` is a real list of `<a>` links, so it's fully reachable and operable with **Tab** and **Enter** alone — no JavaScript or mouse required. The link to the current page carries `aria-current="page"` so assistive tech (and the CSS underline) can announce which page you're on.

**Forms**

- Every input, select, and textarea has a real `<label for="...">` tied to its `id` — never a placeholder standing in for a label, since placeholder text disappears once typing starts and isn't reliably exposed as the field's accessible name.
- The phone field uses `type="tel"` with a `pattern="^\+251[0-9]{9}$"` and an `aria-describedby` hint (`+251` plus 9 digits), so both sighted and screen-reader users get the same format guidance before they submit.
- Both forms use `method="post"` (see the HTML comment above each `<form>`) because they create new records (a reservation, a message) and carry personal data — POST keeps that out of the URL, browser history, and logs, unlike GET.
- Every form control, and the submit button, is a real focusable element, so the whole form can be completed and submitted with keyboard only.

**Tables**

- Both the menu and opening-hours tables have a `<caption>` describing their content, `<thead>`/`<tbody>` sectioning, and `scope="col"` / `scope="row"` on header cells — so a screen reader can announce the correct column or row header as it reads each data cell instead of just a bare number or price.

**Media**

- The dish photo sits inside a `<figure>` with a descriptive `alt` attribute (what's in the photo, not just "food") and a `<figcaption>` giving it context.
- The map `<iframe>` has a `title` attribute describing what it shows, since iframes have no accessible name otherwise.

**Validation**

- Both pages pass HTML5 validation (checked locally with an HTML Nu-checker–style linter) with zero errors; also worth re-checking on [validator.w3.org](https://validator.w3.org) before submission.

Exercises
Complete these in your Day 13 folder and push them to GitHub. Each one drills a different part of
today’s lesson.

1. Write a :root block with at least four custom properties — two colors, one spacing value, one
   font stack — then build a styled button that uses all four via var().
2. Take a 300px-wide card with 24px padding and a 2px border. Show its rendered width with
   content-box, then fix it to exactly 300px with border-box.
3. Given a paragraph that is targeted by an element, a class and an ID rule all setting color,
   predict which wins and explain the specificity score for each.

4. Style a five-row table for an Ethiopian Airlines schedule: zebra rows with tr:nth-child(even), a
   styled header row, and comfortable cell padding.
5. Convert a three-color hex palette into both rgb() and hsl(). For the hsl version, produce a lighter
   hover shade of each by changing only the lightness.

<--------------------!Day 13 Exercises 3----------------->

Exercise 3: Specificity Score ExplanationGiven the following three rules targeting the exact same paragraph:CSSp { color: red; }  
 /_ Element selector _/
.text-color { color: green; } /_ Class selector _/
#main-text { color: blue; } /_ ID selector _/
Winner:The ID selector (#main-text) wins, making the text blue.Specificity Scores Breakdown (IDs, Classes, Elements):
Selector TypeExampleSpecificity ScoreExplanationElement Selectorp(0, 0, 1)0 IDs, 0 Classes,
1 ElementClass Selector.text-color(0, 1, 0)0 IDs, 1 Class, 0 ElementsID Selector#main-text(1, 0, 0)1
ID, 0 Classes, 0 Elements (Hi)
