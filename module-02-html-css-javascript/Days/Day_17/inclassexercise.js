//(subtotal,discountBy,withVat,toETB)

function subtotal(...prices) {
    return prices.reduce((sum, price) => sum + price, 0);
}
function discountBy(rate) {
  return (amount) => amount * (1 - rate);
}
 
function withVat(amount, vatRate = 0.15) {
  return amount * (1 + vatRate);
}

function toETB(amount) {
  return `${amount.toFixed(2)} ETB`;
}

function makeReceiptMaker() {
  let orderNumber = 0; 

  return function makeReceipt(prices, options = {}) 
  {
    const { isMember = false, memberRate = 0.10, vatRate = 0.15 } = options;

    orderNumber += 1;
    
    let amount = subtotal(...prices);
    if (isMember) {
      amount = discountBy(memberRate)(amount);
    }
    amount = withVat(amount, vatRate);

    return `#${orderNumber}: ${toETB(amount)}`;
  };
}

module.exports = {
  subtotal,
  discountBy,
  withVat,
  toETB,
  makeReceiptMaker,
};

console.log("subtotal(100, 200) =", subtotal(120, 200)); // should be 320
console.log("discountBy(0.10)(320) =", discountBy(0.10)(320).toFixed(2));
console.log("withVat(288) =", withVat(288).toFixed(2));
console.log("toETB(331.2) =", toETB(331.2));
console.log("---");

const makeReceipt = makeReceiptMaker();

console.log(makeReceipt([120, 200]));                          
console.log(makeReceipt([80, 45, 30], {  }));    
console.log(makeReceipt([500]));                                