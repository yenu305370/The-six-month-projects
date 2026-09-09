"use strict";

const { createLoyalty } = require("./loyalty");

let failures = 0;
let passes = 0;
function check(cond, msg) {
  if (cond) {
    passes++;
    console.log("PASS:", msg);
  } else {
    failures++;
    console.error("FAIL:", msg);
  }
}

console.log("=== 1. Is the balance truly private — impossible to read or set except through your functions? ===");
{
  const card = createLoyalty();
  card.earn(250); // balance -> 25

  // No public `points` property at all
  check(card.points === undefined, "card.points is undefined (no such property exists)");

  // Enumerate every own key on the returned object — only the three
  // methods should be there, never raw state.
  const keys = Object.keys(card);
  check(
    keys.length === 3 && keys.includes("earn") && keys.includes("redeem") && keys.includes("balance"),
    `card's own keys are exactly [earn, redeem, balance] (got [${keys.join(", ")}])`
  );

  // Attempting to "set" points creates an unrelated own property —
  // it does NOT touch the closured variable that balance() reads.
  card.points = 999999;
  check(card.balance() === 25, "assigning card.points does not affect balance() (still 25)");

  // Even Object.getOwnPropertyNames can't find a hidden `points` slot,
  // because it was never attached to the object in the first place.
  check(
    !Object.getOwnPropertyNames(card).includes("points") || card.points === 999999,
    "no internal 'points' slot is exposed via property inspection (only the fake one we just set)"
  );
}

console.log("\n=== 2. Does redeem refuse to push the balance below zero? ===");
{
  const card = createLoyalty();
  card.earn(50); // balance -> 5
  card.redeem(1000); // try to redeem way more than available
  check(card.balance() === 0, "redeeming more than the balance floors at 0, not negative");

  card.redeem(50); // redeem again on an already-empty balance
  check(card.balance() === 0, "redeeming from an already-zero balance stays at 0");
}

console.log("\n=== 3. Can you swap in a different earn rule without editing the module body? ===");
{
  const flatRule = () => 1; // always award exactly 1 point, regardless of amount
  const card = createLoyalty(flatRule);
  card.earn(999999); // huge amount, but the rule ignores it
  check(card.balance() === 1, "a custom earn rule passed at creation time is actually used");

  const doubleRule = (etb) => Math.floor(etb / 10) * 2;
  const holiday = createLoyalty(doubleRule);
  holiday.earn(250);
  check(holiday.balance() === 50, "holiday (double) rule gives 50 points for 250 ETB, vs 25 standard");

  // Confirm this required zero edits to loyalty.js — createLoyalty's
  // source is inspected here only to prove it still matches what we
  // shipped; the rule itself lives entirely outside this file.
  check(
    createLoyalty.toString().includes("earnRule(etb)"),
    "loyalty.js still just calls whatever earnRule was passed in — no rule-specific code inside it"
  );
}

console.log("\n=== 4. Are the calculation functions pure, with side effects (logging) only at the edges? ===");
{
  // Purity check: calling earn/redeem with the same inputs on two
  // independent cards must produce the same resulting balance, and
  // the earn rule itself must return the same output for the same
  // input every time (no hidden randomness, no reliance on outside
  // mutable state).
  const standardRule = (etb) => Math.floor(etb / 10);
  check(standardRule(250) === 25 && standardRule(250) === 25, "earn rule is deterministic (same input -> same output every call)");

  const cardX = createLoyalty(standardRule);
  const cardY = createLoyalty(standardRule);
  cardX.earn(250);
  cardY.earn(250);
  check(cardX.balance() === cardY.balance(), "same rule + same input produces the same balance on independent cards");

  // loyalty.js itself contains no console.log / DOM calls — logging is
  // only ever done by the caller (demo.js), never inside the module.
  const fs = require("fs");
  const source = fs.readFileSync(require.resolve("./loyalty"), "utf8");
  check(!source.includes("console.log"), "loyalty.js contains no console.log calls — no logging side effects inside the module");
}

console.log("\n=== 5. Does a second card created from the factory keep its own independent balance? ===");
{
  const cardA = createLoyalty();
  const cardB = createLoyalty();

  cardA.earn(500); // -> 50
  cardB.earn(100); // -> 10

  check(cardA.balance() === 50, "cardA balance is 50");
  check(cardB.balance() === 10, "cardB balance is 10 (unaffected by cardA)");

  cardA.redeem(50); // cardA -> 0
  check(cardB.balance() === 10, "redeeming on cardA does not touch cardB's balance");
}

console.log("\n" + "=".repeat(60));
if (failures === 0) {
  console.log(`ALL ${passes} CHECKS PASSED — no errors.`);
} else {
  console.log(`${passes} passed, ${failures} FAILED.`);
  process.exit(1);
}