//module
function withVat(amount, vatRate = 0.15) {
  return amount * (1 + vatRate);
}

function format(amount) {
  return `${amount.toFixed(2)} ETB`;
}
function total(items) {
  const subtotal = items.reduce((sum, { price, qty }) => sum + price * qty, 0);
  return withVat(subtotal);
}

module.exports = { withVat, format, total };


// Each order has an id and a list of items ({ price, qty }).
module.exports = [
  {
    id: 1,
    customer: "Sara",
    items: [
      { price: 120, qty: 2 },
      { price: 50, qty: 1 },
    ],
  },
  {
    id: 2,
    customer: "Dawit",
    items: [
      { price: 300, qty: 1 },
      { price: 90, qty: 2 },
    ],
  },
  {
    id: 3,
    customer: "Hana",
    items: [
      { price: 45, qty: 5 },
      { price: 20, qty: 3 },
    ],
  },
];
const {  to } = require("./pricing");
const orders = require("./orders");


const ordersWithTotals = orders.map((order) => ({
  ...order,
  total: total(order.items),
}));

const bigOrders = ordersWithTotals.filter((order) => order.total > 500);


console.log("Addis Market — Order Summary");
console.log("-----------------------------");
ordersWithTotals.forEach((order) => {
  console.log(`Order #${order.id} (${order.customer}): ${format(order.total)}`);
});

console.log("-----------------------------");
console.log(
  `Orders over 500 ETB: ${
    bigOrders.length ? bigOrders.map((o) => `#${o.id}`).join(", ") : "none"
  }`
);

const grandTotal = ordersWithTotals.reduce((sum, order) => sum + order.total, 0);
console.log(`Grand total: ${format(grandTotal)}`);