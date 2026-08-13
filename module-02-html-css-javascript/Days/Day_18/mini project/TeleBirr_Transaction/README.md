TeleBirr Transaction Report

What the project does

A small report generator for an Addis shop's TeleBirr transactions. It
takes an array of transaction objects and, using array methods and modern
JavaScript syntax, produces:

- separate lists of credit and debit transactions,
- total credit and debit amounts,
- a list of formatted receipt strings,
- a demonstration of updating a transaction's amount immutably.

Run it with:

bash
node app.js

## Module responsibilities

### `transactions.js`

Contains and exports the raw transaction data — an array of objects shaped
`{ id, customer, amount, type }`, where `type` is `"credit"` or `"debit"`.
This module holds data only; it has no logic.

### `report.js`

Contains and exports the functions that generate the transaction
summary/report. All functions are pure (they don't mutate their inputs
or print anything):

- `getCredits(txns)` — `filter()`s the array down to credit transactions.
- `getDebits(txns)` — `filter()`s the array down to debit transactions.
- `totalAmount(txns)` — `reduce()`s a list of transactions to the sum of
  their `amount`s (used for both the credit total and the debit total).
- `formatReceipts(txns)` — `map()`s over transactions, destructuring
  `{ customer, amount }` in the callback parameter, and returns receipt
  strings built with a template literal, e.g. `Receipt: Abebe — ETB 500`.
- `correctAmount(txn, newAmount)` — uses the spread operator
  (`{ ...txn, amount: newAmount }`) to return a **new** transaction object
  with a corrected amount, leaving the original object unchanged.

`app.js`
Imports the transaction data from `transactions.js` and the report
functions from `report.js`, runs the report, and prints the results to
the console. It contains no summary logic of its own — just wiring and
`console.log` calls.

JavaScript concepts used

- `filter()` — to separate credit and debit transactions.
- `reduce()` — to calculate total credit and total debit amounts.
- `map()` — to build the list of formatted receipt strings.
- Destructuring — `{ customer, amount }` destructured directly in the
  `map()` callback parameter (and `{ amount }` in `reduce()`).
- Template literals — used to build each receipt string and console
  output.
- Spread syntax (`...`) — to create an updated copy of a transaction
  without mutating the original.
- ES modules (`export` / `import`) — logic split across three files.

Sample output

```
=== TeleBirr Transaction Report ===

Credit transactions: 4
Debit transactions:  3

Total credit amount: ETB 2730
Total debit amount:  ETB 505

Receipts:
Receipt: Almaz — ETB 250
Receipt: Dawit — ETB 600
Receipt: Tigist — ETB 180
Receipt: Bereket — ETB 1200
Receipt: Selam — ETB 75
Receipt: Yonas — ETB 430
Receipt: Abebe — ETB 500

=== Correction demo (spread, no mutation) ===
Original:  { id: 1, customer: 'Almaz', amount: 250, type: 'debit' }
Corrected: { id: 1, customer: 'Almaz', amount: 300, type: 'debit' }
Original unchanged? yes
```

## Self-check

- [x] `filter()` used to separate credits and debits.
- [x] `reduce()` used to calculate credit and debit totals.
- [x] `map()` used to create receipt strings.
- [x] `formatReceipts`'s callback destructures `{ customer, amount }`.
- [x] Template literals used for receipt strings.
- [x] Spread syntax (`correctAmount`) creates a new transaction object.
- [x] The original transaction is not mutated (confirmed in sample output).
- [x] Code split into `transactions.js`, `report.js`, `app.js`.
- [x] `export` and `import` used correctly across all three modules.
- [x] `README.md` included with sample output.
- [x] Project runs successfully (`node app.js`) and produces the report above.
