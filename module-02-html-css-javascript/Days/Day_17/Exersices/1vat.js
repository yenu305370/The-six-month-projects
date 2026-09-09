"use strict";

// Default parameter: rate defaults to 0.15 (15%) if not supplied.
function vat(amount, rate = 0.15) {
  return amount * rate;
}

// Same logic as an arrow function with an implicit return
// (no braces, no `return` keyword needed).
const vatArrow = (amount, rate = 0.15) => amount * rate;

if (require.main === module) {
  console.log("vat(1000) =", vat(1000));            // uses default rate 0.15 -> 150
  console.log("vat(1000, 0.1) =", vat(1000, 0.1));   // explicit rate -> 100
  console.log("vatArrow(1000) =", vatArrow(1000));   // default rate -> 150
  console.log("vatArrow(1000, 0.1) =", vatArrow(1000, 0.1)); // -> 100
}

module.exports = { vat, vatArrow };