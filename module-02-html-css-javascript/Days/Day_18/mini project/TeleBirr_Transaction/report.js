
// report.js

export const getCredits = (transactions) => transactions.filter((transaction) => transaction.type === "credit");

export const getDebits = (transactions) => transactions.filter((transaction) => transaction.type === "debit");

export const totalAmount = (transactions) =>
  transaction.reduce((sum, { amount }) => sum + amount, 0);


export const formatReceipts = (transactions) =>
  transactions.map(({ customer, amount }) => `Receipt: ${customer} — ETB ${amount}`);

export const correctAmount = (transactions, newAmount) => ({
  ...transaction,
  amount: newAmount,
});

