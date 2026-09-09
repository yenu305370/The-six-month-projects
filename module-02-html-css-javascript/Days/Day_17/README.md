# Loyalty Card — Closures & Higher-Order Functions

A small JavaScript module demonstrating closures, factory functions, and
higher-order functions, built around a loyalty-points card.

## Files

| File                                   | Purpose                                                                                                                                                                                  |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `exercises.js`                         | Warm-up exercises 1–5: VAT function (default param + arrow/implicit return), a `makeCounter` closure, a `discountBy` factory, a higher-order `applyToAll`, and a `forEach` city printer. |
| `loyalty.js`                           | The `createLoyalty` factory/module. Works in Node (`require`) and in the browser (`<script>` tag, exposes `window.Loyalty`) unchanged.                                                   |
| `app.js`                               | Node demo script: earning, redeeming, printing the balance, and swapping in a different earn rule.                                                                                       |
| `index.html` / `styles.css` / `app.js` | Browser demo: an interactive loyalty card (earn/redeem/swap-rule buttons, live balance, action log) plus a button that runs exercises 1–5 and prints their output on the page.           |

## Running it

```bash
node exercises.js
node app.js
```

No dependencies or build step — plain Node.js CommonJS modules.

For the browser demo, just open `index.html` directly in a browser (or serve the
folder with any static server) — no build step there either.

## How the balance stays private

```js
function createLoyalty(earnRule = (etb) => Math.floor(etb / 10)) {
  let points = 0; // private state (closure)

  return {
    earn(etb) {
      points += earnRule(etb);
    },
    redeem(p) {
      points = Math.max(0, points - p);
    },
    balance() {
      return points;
    },
  };
}
```

`points` is declared with `let` **inside** `createLoyalty`. It is a local
variable of that function call — it is never assigned to a property on the
returned object (there is no `this.points = 0` anywhere). The three methods
(`earn`, `redeem`, `balance`) are defined inside `createLoyalty` too, so each
one forms a **closure** over that exact `points` variable: they keep a
reference to it even after `createLoyalty` has finished running and returned.

Because `points` was never exposed, there is no path to it from outside:

```js
const card = createLoyalty();
card.points; // undefined — no such property exists
card.points = 99999; // creates an unrelated property on the object;
card.balance(); // still reflects the real, closured `points`
```

The only way to change the balance is by calling `earn()` or `redeem()`,
and the only way to read it is by calling `balance()`.

Every call to `createLoyalty()` runs the function body again, which creates
a **brand-new** `points` variable and a brand-new set of methods closing
over it. That's why two cards from the same factory never interfere with
each other:

```js
const cardA = createLoyalty();
const cardB = createLoyalty();
cardA.earn(500); // cardA -> 50
cardB.earn(100); // cardB -> 10, cardA is untouched
```

## Swapping the earn rule

`earnRule` is a parameter, i.e. a plain higher-order-function argument. The
factory doesn't know or care how points are calculated — it just calls
whatever function was passed in when `earn()` runs. That means a new
rule (like double points for a holiday promotion) can be supplied at
creation time without ever editing `loyalty.js`:

```js
const holiday = createLoyalty((etb) => Math.floor(etb / 10) * 2);
holiday.earn(250); // 50 points instead of the usual 25
```

## Self-check (from the assignment)

- ✅ Balance is truly private\*\* — no `points` property exists on the
  returned object; only `earn`, `redeem`, and `balance` can touch it.
- ✅ `redeem` never goes negative\*\* — `Math.max(0, points - p)` floors
  the result at zero
- ✅ Earn rule is swappable\*\* — pass a different function into
  `createLoyalty(...)`; the module body is never edited.
- ✅ **Calculation functions are pure at the core** — `earnRule` and the
  arithmetic inside `earn`/`redeem` have no side effects; all logging
  happens only in `app.js`, at the edge of the program.
- ✅ **Independent balances** — each `createLoyalty()` call creates its
  own `points` closure, demonstrated with `cardA`/`cardB` in `app.js`.
