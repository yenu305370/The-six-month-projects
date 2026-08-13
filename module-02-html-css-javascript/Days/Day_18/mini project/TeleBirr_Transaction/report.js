
// report.js

<<<<<<< HEAD
import { transactions } from "../Transactions.js";

export const getCredits = (transactions) => transactions.filter((transaction) => transactions.type === "credit");

export const getDebits = (transactions) => transactions.filter((transaction) => transactions.type === "debit");

export const totalAmount = (transaction) =>
  transactions.reduce((sum, { amount }) => sum + amount, 0);


export const formatReceipts = (transaction) =>
  transactions.map(({ customer, amount }) => `Receipt: ${customer} — ETB ${amount}`);

export const correctAmount = (transaction, newAmount) => ({
  ...transactions,
=======
export const getCredits = (transactions) => transactions.filter((transaction) => transaction.type === "credit");

export const getDebits = (transactions) => transactions.filter((transaction) => transaction.type === "debit");

export const totalAmount = (transactions) =>
  transaction.reduce((sum, { amount }) => sum + amount, 0);


export const formatReceipts = (transactions) =>
  transactions.map(({ customer, amount }) => `Receipt: ${customer} — ETB ${amount}`);

export const correctAmount = (transactions, newAmount) => ({
  ...transaction,
>>>>>>> be0353314db25dc552dd7f14dea4b89037312890
  amount: newAmount,
});

