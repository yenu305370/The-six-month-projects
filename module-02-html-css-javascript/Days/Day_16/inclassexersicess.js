
// TeleBirr Tip & Split Calculator

const billInput = "450";        
const partySizeInput = "3";     
const paymentMethod = "TeleBirr"; 

const bill = Number(billInput);
const partySize = Number(partySizeInput);

if (Number.isNaN(bill) || Number.isNaN(partySize) || partySize <= 0) {
  console.log("Invalid input: bill and partySize must be valid numbers, partySize > 0.");
  process.exit(1);
}

const tipRate = bill > 300 ? 0.10 : 0.05;
const tip = bill * tipRate;

let serviceFee = 0;
switch (paymentMethod) {
  case "TeleBirr":
    serviceFee = bill * 0.015; 
    break;
  case "CBE Birr":
    serviceFee = bill * 0.01; 
    break;
  default:
    serviceFee = null; 
}

const total = bill + tip + serviceFee;
const perPerson = total / partySize;

console.log(`Bill: ${bill.toFixed(2)} ETB`);
console.log(`Tip (${(tipRate * 100).toFixed(0)}%): ${tip.toFixed(2)} ETB`);
console.log(`${paymentMethod} service fee: ${serviceFee.toFixed(2)} ETB`);
console.log(`Total: ${total.toFixed(2)} ETB`);
console.log(`Split between ${partySize} people: ${perPerson.toFixed(2)} ETB each`);