"use strict";

const { vat } = require("./1-vat");

// Higher-order function: takes a list and a function, runs fn over
// every item, and returns the results (doesn't care what fn does).
function applyToAll(list, fn) {
  return list.map(fn);
}

const prices = [100, 250, 1000, 40];
const pricesWithVat = applyToAll(prices, (p) => p + vat(p));

console.log("prices:", prices);
console.log("prices with VAT added:", pricesWithVat);

module.exports = { applyToAll };