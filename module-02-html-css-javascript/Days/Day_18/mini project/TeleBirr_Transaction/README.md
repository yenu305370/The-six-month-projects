TeleBirr Transaction Report

A small report generator over a list of TeleBirr transactions, built with
`filter`/`map`/`reduce`, destructuring, and spread — split into three ES
modules.

Running it

bash
node app.js

Module responsibilities

`transactions.js` — exports the raw transaction data only
(`{ id, customer, amount, type }`).

`report.js`\*\* — pure functions that summarise/format transactions:
`totalByType(txns, type)` — `filter`s to one type, then `reduce`s to a
total (used for both `"debit"` and `"credit"`).
`formatReceipts(txns)` — `map`s over transactions, destructuring
`{ customer, amount, type }` in the callback, returning template-literal
receipt strings.
`correctAmount(txn, newAmount)` — uses spread (`{ ...txn, amount:
    newAmount }`) to return a corrected copy of a transaction without
mutating the original.

`app.js` — imports both modules and prints the report: debit total,
credit total, formatted receipts, and a before/after spread-correction
demo.

Sample output

Debits: 430 ETB
Credits: 600 ETB

Receipts:
Almaz: -250 ETB
Dawit: +600 ETB
Tigist: -180 ETB

Original: { id: 1, customer: 'Almaz', amount: 250, type: 'debit' }
Corrected: { id: 1, customer: 'Almaz', amount: 300, type: 'debit' }

Self-check

- Uses `filter`, `map`, `reduce` — no manual counters or loops.
- `formatReceipts`'s `map` callback destructures the transaction object.
- `correctAmount` uses spread; `Original` still shows `amount: 250`,
  confirming no mutation.
- Logic split across three modules with clear `export`/`import` lines.
- Receipt strings use template literals with customer and ETB amount.
