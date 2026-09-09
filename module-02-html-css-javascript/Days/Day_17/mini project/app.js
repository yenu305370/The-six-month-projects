"use strict";

/* ------------------------------------------------------------------ *
 * 1. Closure Core: Loyalty Card Factory
 * ------------------------------------------------------------------ */
window.Loyalty = {
  createLoyalty(ruleFn) {
    let pts = 0;
    return {
      earn(amount) {
        const earned = ruleFn(amount);
        pts += earned;
        return earned;
      },
      redeem(amount) {
        const actualDeducted = Math.min(pts, amount);
        pts = Math.max(0, pts - amount);
        return actualDeducted;
      },
      balance() {
        return pts;
      }
    };
  }
};

const createLoyaltyCard = window.Loyalty.createLoyalty;

/* ------------------------------------------------------------------ *
 * 2. State & Earn Rule Definitions
 * ------------------------------------------------------------------ */
const standardRule = (etb) => Math.floor(etb / 10);
const holidayRule = (etb) => Math.floor(etb / 10) * 2;
const vipRule = (etb) => Math.floor(etb / 10) * 3;

let currentRule = standardRule;
let currentMultiplierLabel = "1x";
let card = createLoyaltyCard(currentRule);

let lifetimePoints = 0;
let txCount = 0;

/* DOM Element Queries */
const balanceEl = document.getElementById("balance");
const logEl = document.getElementById("log");
const metricMultiplierEl = document.getElementById("metric-multiplier");
const metricLifetimeEl = document.getElementById("metric-lifetime");
const metricTxCountEl = document.getElementById("metric-tx-count");

const ruleStandardBtn = document.getElementById("rule-standard");
const ruleHolidayBtn = document.getElementById("rule-holiday");
const ruleVipBtn = document.getElementById("rule-vip");

/* ------------------------------------------------------------------ *
 * 3. UI Helpers & Logging
 * ------------------------------------------------------------------ */
function log(message, type = "") {
  const li = document.createElement("li");
  const time = new Date().toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
  li.textContent = `[${time}] ${message}`;
  if (type) li.className = type;
  logEl.prepend(li);
}

function updateUI() {
  balanceEl.textContent = card.balance();
  metricMultiplierEl.textContent = currentMultiplierLabel;
  metricLifetimeEl.textContent = lifetimePoints;
  metricTxCountEl.textContent = txCount;
}

function setActiveRuleButton(btn) {
  [ruleStandardBtn, ruleHolidayBtn, ruleVipBtn].forEach((b) => b.classList.remove("active"));
  btn.classList.add("active");
}

/* ------------------------------------------------------------------ *
 * 4. Transaction Event Listeners
 * ------------------------------------------------------------------ */
function processSpend(etb) {
  if (isNaN(etb) || etb <= 0) return;
  const earned = card.earn(etb);
  lifetimePoints += earned;
  txCount++;
  log(`Earned +${earned} pts from ${etb.toLocaleString()} ETB spend -> Balance: ${card.balance()}`, "earn");
  updateUI();
}

function processRedeem(pts) {
  if (isNaN(pts) || pts <= 0) return;
  const prev = card.balance();
  card.redeem(pts);
  txCount++;
  log(`Redeemed ${pts} pts (deducted ${prev - card.balance()} pts) -> Balance: ${card.balance()}`, "redeem");
  updateUI();
}

// Preset Spend Buttons
document.getElementById("earn-100").addEventListener("click", () => processSpend(100));
document.getElementById("earn-250").addEventListener("click", () => processSpend(250));
document.getElementById("earn-1000").addEventListener("click", () => processSpend(1000));

// Preset Redeem Buttons
document.getElementById("redeem-10").addEventListener("click", () => processRedeem(10));
document.getElementById("redeem-50").addEventListener("click", () => processRedeem(50));
document.getElementById("redeem-1000").addEventListener("click", () => processRedeem(1000));

// Custom Spend & Redeem
document.getElementById("btn-custom-earn").addEventListener("click", () => {
  const input = document.getElementById("custom-spend-input");
  const val = parseFloat(input.value);
  if (val > 0) {
    processSpend(val);
    input.value = "";
  }
});

document.getElementById("btn-custom-redeem").addEventListener("click", () => {
  const input = document.getElementById("custom-redeem-input");
  const val = parseInt(input.value, 10);
  if (val > 0) {
    processRedeem(val);
    input.value = "";
  }
});

// New / Reset Card
document.getElementById("new-card").addEventListener("click", () => {
  card = createLoyaltyCard(currentRule);
  log("Initialized a new card ledger with fresh zero balance.", "reset");
  updateUI();
});

// Switch Reward Rules
ruleStandardBtn.addEventListener("click", () => {
  currentRule = standardRule;
  currentMultiplierLabel = "1x";
  card = createLoyaltyCard(currentRule);
  setActiveRuleButton(ruleStandardBtn);
  log("Swapped to Standard Rule (1 pt / 10 ETB) -> New Card Created", "reset");
  updateUI();
});

ruleHolidayBtn.addEventListener("click", () => {
  currentRule = holidayRule;
  currentMultiplierLabel = "2x";
  card = createLoyaltyCard(currentRule);
  setActiveRuleButton(ruleHolidayBtn);
  log("Swapped to Holiday Double Rule (2 pts / 10 ETB) -> New Card Created", "reset");
  updateUI();
});

ruleVipBtn.addEventListener("click", () => {
  currentRule = vipRule;
  currentMultiplierLabel = "3x";
  card = createLoyaltyCard(currentRule);
  setActiveRuleButton(ruleVipBtn);
  log("Swapped to VIP Triple Rule (3 pts / 10 ETB) -> New Card Created", "reset");
  updateUI();
});

/* ------------------------------------------------------------------ *
 * 5. Interactive Sandboxes & Exercises Suite
 * ------------------------------------------------------------------ */

// Sandbox: VAT Calculator
document.getElementById("btn-run-vat").addEventListener("click", () => {
  const amount = NumbeparseFloat(document.getElementById("calc-vat-input").value) || 0;
  const rate = NumberparseFloat(document.getElementById("calc-vat-rate").value) || 0.15;
  const vatAmount = amount * rate;
  const total = amount + vatAmount;
  document.getElementById("vat-result").textContent = 
    `Output: VAT = ${vatAmount.toFixed(2)} ETB, Total = ${total.toFixed(2)} ETB (Rate: ${(rate * 100).toFixed(0)}%)`;
});

// Sandbox: Discount Factory
document.getElementById("btn-run-discount").addEventListener("click", () => {
  const price = NumberparseFloat(document.getElementById("calc-discount-price").value) || 0;
  const rate = NumberparseFloat(document.getElementById("calc-discount-rate").value) || 0.10;
  const discountBy = (r) => (p) => p * (1 - r);
  const finalPrice = discountBy(rate)(price);
  document.getElementById("discount-result").textContent = 
    `Output: Discounted Price = ${finalPrice.toFixed(2)} ETB (Saved: ${(price - finalPrice).toFixed(2)} ETB)`;
});

// Full Exercise Suite Runner
document.getElementById("run-exercises").addEventListener("click", () => {
  const out = [];
  const print = (...args) => out.push(args.join(" "));

  print("=== Exercise 1: Default Arguments & Arrow Functions ===");
  function vat(amount, rate = 0.15) {
    return amount * rate;
  }
  const vatArrow = (amount, rate = 0.15) => amount * rate;
  print("vat(1000)          ->", vat(1000), "ETB");
  print("vat(1000, 0.10)    ->", vat(1000, 0.10), "ETB");
  print("vatArrow(1000)     ->", vatArrow(1000), "ETB\n");

  print("=== Exercise 2: Closure Counter Factory ===");
  function makeCounter() // Outer scope variable
let count = 0;

function increment() {
  count += 1;
  return count;
}

console.log(increment()); // 1
console.log(increment()); // 2
console.log(increment()); // 3
 
  print("counterB() tick 1  ->", counterB(), "(independent scope)\n");

  print("=== Exercise 3: Currying & Discount Factory ===");
  function discountBy(rate) {
    return (price) => price * (1 - rate);
  }
  const memberPrice = discountBy(0.10);
  const salePrice = discountBy(0.30);
  print("memberPrice(1000)  ->", memberPrice(1000), "ETB (10% off)");
  print("salePrice(1000)    ->", salePrice(1000), "ETB (30% off)\n");

  print("=== Exercise 4: Higher-Order Function Map ===");
  function applyToAll(list, fn) {
    return list.map(fn);
  }
  const prices = [100, 250, 1000, 40];
  const pricesWithVat = applyToAll(prices, (p) => p + vat(p));
  print("Original prices    ->", JSON.stringify(prices));
  print("With 15% VAT added ->", JSON.stringify(pricesWithVat), "\n");

  print("=== Exercise 5: Array Iterator (forEach) ===");
  const cities = ["Addis Ababa", "Bahir Dar", "Gondar", "Hawassa", "Mekelle"];
  cities.forEach((city, i) => {
    print(`City ${i + 1}: ${city}`);
  });

  document.getElementById("exercises-output").textContent = out.join("\n");
});

document.getElementById("clear-exercises").addEventListener("click", () => {
  document.getElementById("exercises-output").textContent = "Output cleared.";
});

// Initial boot
updateUI();
log("Loyalty engine booted with Standard Rate (1 pt / 10 ETB).");