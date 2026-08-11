// app.js
// Responsibility: import data and report functions, run the report,
// and print the results to the console.

import { transactions } from "./transactions.js";
import {
  getCredits,
  getDebits,
  totalAmount,
  formatReceipts,
  correctAmount,
} from "./report.js";

console.log("=== TeleBirr Transaction Report ===\n");

// filter(): separate credits and debits
const credits = getCredits(transactions);
const debits = getDebits(transactions);

console.log(`Credit transactions: ${credits.length}`);
console.log(`Debit transactions:  ${debits.length}\n`);

// reduce(): totals
console.log(`Total credit amount: ETB ${totalAmount(credits)}`);
console.log(`Total debit amount:  ETB ${totalAmount(debits)}\n`);

// map() + destructuring: receipts
console.log("Receipts:");
formatReceipts(transactions).forEach((line) => console.log(line));

// spread: correct transaction #1's amount without mutating the original
const original = transactions[0];
const corrected = correctAmount(original, 300);

console.log("\n=== Correction demo (spread, no mutation) ===");
console.log("Original: ", original);
console.log("Corrected:", corrected);
console.log(`Original unchanged? ${original.amount === 250 ? "yes" : "no"}`);