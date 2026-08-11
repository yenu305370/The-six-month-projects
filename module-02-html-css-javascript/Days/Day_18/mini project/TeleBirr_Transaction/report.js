
// report.js

export const getCredits = (txns) => txns.filter((t) => t.type === "credit");

export const getDebits = (txns) => txns.filter((t) => t.type === "debit");

export const totalAmount = (txns) =>
  txns.reduce((sum, { amount }) => sum + amount, 0);


export const formatReceipts = (txns) =>
  txns.map(({ customer, amount }) => `Receipt: ${customer} — ETB ${amount}`);

export const correctAmount = (txn, newAmount) => ({
  ...txn,
  amount: newAmount,
});

