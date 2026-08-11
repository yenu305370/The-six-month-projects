<<<<<<< HEAD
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
=======

// report.js
export const totalByType = (txns, type) =>
  txns.filter(t => t.type === type)
      .reduce((sum, { amount }) => sum + amount, 0);

export const splitByType = (txns) => ({
  credits: txns.filter(t => t.type === "credit"),
  debits: txns.filter(t => t.type === "debit"),
});

export const netBalance = (txns) =>
  totalByType(txns, "credit") - totalByType(txns, "debit");

export const formatReceipts = (txns) =>
  txns.map(({ customer, amount, type }) => {
    const sign = type === "credit" ? "+" : "-";
    return `${customer}: ${sign}${amount} ETB`;
  });

export const correctAmount = (txn, newAmount) => ({
  ...txn,
  amount: newAmount,
});
>>>>>>> c23734a1ba244d3c2a563f6474932e102dd497da
