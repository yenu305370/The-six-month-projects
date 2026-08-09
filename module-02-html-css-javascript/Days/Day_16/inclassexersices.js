// TeleBirr Tip & Split Calculator


const bill = "350";          
const partySize = 4;         
const provider = "telebirr"; 

const billAmount = Number(bill);

const TIP_THRESHOLD = 300;
const tipRate = billAmount > TIP_THRESHOLD ? 0.10 : 0.05;
const tipAmount = billAmount * tipRate;

let serviceFee;
switch (provider) {
  case "telebirr":
    serviceFee = 5;
    break;
  case "cbebirr":
    serviceFee = 7;
    break;
  default:
    serviceFee = 0;
}

const total = billAmount + tipAmount + serviceFee;
const perPerson = total / partySize;

// ---- Print results ----
console.log(`Bill: ${billAmount.toFixed(2)} ETB`);
console.log(`Tip (${(tipRate * 100).toFixed(0)}%): ${tipAmount.toFixed(2)} ETB`);
console.log(`Service Fee (${provider}): ${serviceFee.toFixed(2)} ETB`);
console.log(`Total: ${total.toFixed(2)} ETB`);
console.log(`Split between ${partySize} people: ${perPerson.toFixed(2)} ETB each`);