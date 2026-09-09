"use strict";

// Factory: takes a discount rate and returns a function that applies it.
function discountBy(rate) {
  return (price) => price * (1 - rate);
}

const memberPrice = discountBy(0.10); // 10% off
const salePrice = discountBy(0.30);   // 30% off

const price = 1000; // ETB

console.log("memberPrice(1000):", memberPrice(price)); // 900
console.log("salePrice(1000):", salePrice(price));     // 700

module.exports = { discountBy };