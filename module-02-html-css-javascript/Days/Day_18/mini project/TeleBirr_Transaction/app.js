// app.js
import { transactions } from "./transactions.js";
import { 
  splitByType,
  formatReceipts,
  correctAmount,
  netBalance,
} from "./report.js";

console.log("\n=== TeleBirr Transaction Report ===\n");


const totalCredits = totalByType(transactions, "credit");
const totalDebits = totalByType(transactions, "debit");
console.log(`Total credits: ${totalCredits} ETB`);
console.log(`Total debits:  ${totalDebits} ETB`);
console.log(`Net balance:   ${netBalance(transactions)} ETB\n`);


const { credits, debits } = splitByType(transactions);
console.log(`Credit transactions: ${credits.length}`);
console.log(`Debit transactions:  ${debits.length}\n`);

console.log("Receipts:");
formatReceipts(transactions).forEach((line) => console.log(`  ${line}`));


const original = transactions[0];
const corrected = correctAmount(original, 300);
console.log("\n=== Correction demo (spread, no mutation) ===");
console.log("Original: ", original);
console.log("Corrected:", corrected);
console.log(
  `Original unchanged? ${original.amount === 250 ? "yes" : "no"}`
);