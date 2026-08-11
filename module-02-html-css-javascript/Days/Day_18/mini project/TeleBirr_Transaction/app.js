// app.js

import { transactions } from "./transactions.js";
import {
  getCredits,
  getDebits,
  totalAmount,
  formatReceipts,
  correctAmount,
} from "./report.js";

console.log("=== TeleBirr Transaction Report ===\n");

const credits = getCredits(transactions);
const debits = getDebits(transactions);

console.log(`Credit transactions: ${credits.length}`);
console.log(`Debit transactions:  ${debits.length}\n`);

console.log(`Total credit amount: ETB ${totalAmount(credits)}`);
console.log(`Total debit amount:  ETB ${totalAmount(debits)}\n`);

console.log("Receipts:");
formatReceipts(transactions).forEach((line) => console.log(line));

const original = transactions[0];
const corrected = correctAmount(original, 300);

console.log("\n=== Correction demo (spread, no mutation) ===");
console.log("Original: ", original);
console.log("Corrected:", corrected);
console.log(`Original unchanged? ${original.amount === 250 ? "yes" : "no"}`);
