
// report.js

import { transactions } from "../Transactions.js";

export const getCredits = (transactions) => transactions.filter((transaction) => transactions.type === "credit");

export const getDebits = (transactions) => transactions.filter((transaction) => transactions.type === "debit");

export const totalAmount = (transaction) =>
  transactions.reduce((sum, { amount }) => sum + amount, 0);


export const formatReceipts = (transaction) =>
  transactions.map(({ customer, amount }) => `Receipt: ${customer} — ETB ${amount}`);

export const correctAmount = (transaction, newAmount) => ({
  ...transactions,
  amount: newAmount,
});

