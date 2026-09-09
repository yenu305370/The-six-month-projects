# Day 17 — Functions, Closures & Higher-Order Functions

Five short exercises, each in its own file, run and confirmed with `node <file>`.

## Files

| File                  | Exercise                                                                                                               |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| `1-vat.js`            | `vat(amount, rate = 0.15)` with a default parameter, plus the same logic as an arrow function with an implicit return. |
| `2-counter.js`        | `makeCounter()` — a closure returning a function that increments a private `count`.                                    |
| `3-discount.js`       | `discountBy(rate)` factory, used to build `memberPrice` (10%) and `salePrice` (30%), applied to 1000 ETB.              |
| `4-apply-to-all.js`   | `applyToAll(list, fn)` — a higher-order function, used to add VAT to an array of prices.                               |
| `5-forEach-cities.js` | `forEach` callback printing each Ethiopian city with its 1-based index.                                                |

## Running

```bash
node 1-vat.js
node 2-counter.js
node 3-discount.js
node 4-apply-to-all.js
node 5-forEach-cities.js
```

No dependencies — plain Node.js.

## Confirmed output

```
=== 1-vat.js ===
vat(1000) = 150
vat(1000, 0.1) = 100
vatArrow(1000) = 150
vatArrow(1000, 0.1) = 100

=== 2-counter.js ===
counterA(): 1
counterA(): 2
counterA(): 3
counterB(): 1
counterA(): 4

=== 3-discount.js ===
memberPrice(1000): 900
salePrice(1000): 700

=== 4-apply-to-all.js ===
prices: [ 100, 250, 1000, 40 ]
prices with VAT added: [ 115, 287.5, 1150, 46 ]

=== 5-forEach-cities.js ===
1. Addis Ababa
2. Bahir Dar
3. Gondar
4. Hawassa
5. Mekelle
```

## Why `count` stays private (Exercise 2)

`count` is a local variable declared with `let` inside `makeCounter`. It is
never attached to the returned function as a property, so nothing outside
`makeCounter` has a name for it. The returned `increment` function is the
only piece of code that can reach `count`, because it was defined inside
`makeCounter` and forms a **closure**: it keeps a live reference to that
exact `count` binding even after `makeCounter` has finished running. Every
call to `makeCounter()` creates a fresh, separate `count`, which is why
`counterA` and `counterB` count independently instead of sharing state.
