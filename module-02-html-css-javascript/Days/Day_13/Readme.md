# Day 13 Exercises — CodeOps Module 2

Five short drills from the Day 13 reading sheet, all rendered on one page
(`index.html` + `styles.css`) so each answer can be checked live in the browser.

## 1. Custom properties → button

The custom properties are scoped to `.var-btn` (rather than global `:root`)
so this one component is self-contained: two colors (`--color-primary`,
`--color-primary-dark`), one spacing value (`--space-md`), and one font
stack (`--font-stack`). The button consumes all four with `var()`, including
the hover state, which swaps to the darker color variable.

## 2. content-box vs. border-box

Both boxes declare `width: 300px`, `padding: 24px`, `border: 2px solid`.

- **`content-box`** (the browser default) adds padding and border _on top of_
  the declared width: `300 + (24 × 2) + (2 × 2) = 352px` rendered.
- **`border-box`** subtracts padding and border _from_ the declared width
  instead, so the box renders at exactly the declared `300px`.

## 3. Specificity: element vs. class vs. ID

```css
p {
  color: blue;
} /* 0-0-0-1 */
.warning {
  color: orange;
} /* 0-0-1-0 */
#notice {
  color: red;
} /* 0-1-0-0 */
```

**Winner: `#notice` → red.**

Specificity is a 4-column tuple `(inline, ID, class, element)` compared
left to right, not summed into a single number:

| Selector   | Type    | Score   |
| ---------- | ------- | ------- |
| `p`        | element | 0-0-0-1 |
| `.warning` | class   | 0-0-1-0 |
| `#notice`  | ID      | 0-1-0-0 |

One ID always outranks any number of classes, and one class always
outranks any number of elements — so no matter what order the three rules
appear in the stylesheet, the ID rule wins and the paragraph renders red.

## 4. Ethiopian Airlines schedule table

Five sample departures from Bole International Airport. Zebra striping via
`tr:nth-child(even)`, a solid-color header row, and `padding: 16px` on every
cell for comfortable reading.

## 5. Hex → rgb() → hsl(), lightness-only hover

| Name   | hex       | rgb()               | hsl()                | hover (L only)       |
| ------ | --------- | ------------------- | -------------------- | -------------------- |
| Forest | `#1B4B43` | `rgb(27, 75, 43)`   | `hsl(140, 47%, 20%)` | `hsl(140, 47%, 30%)` |
| Gold   | `#D9A441` | `rgb(217, 164, 65)` | `hsl(39, 67%, 55%)`  | `hsl(39, 67%, 65%)`  |
| Berry  | `#B23A48` | `rgb(178, 58, 72)`  | `hsl(353, 51%, 46%)` | `hsl(353, 51%, 56%)` |

Each swatch button stores its hue/saturation/lightness as custom properties
and the `:hover` rule only overrides `--l`, so hue and saturation never move
— the hover color always reads as "the same color, lighter."

## Pushing to GitHub

```bash
git init
git add index.html styles.css README.md
git commit -m "Day 13 exercises"
git branch -M main
git remote add origin https://github.com/<your-username>/day13-exercises.git
git push -u origin main
```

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
