type DeliveryArea = "Bole" | "Kirkos" | "Yeka" | "Arada";

type OrderStatus =
  | "pending"
  | "preparing"
  | "out-for-delivery"
  | "delivered"
  | "cancelled";

type FoodOrder = {
  id: string;
  customerName: string;
  deliveryArea: DeliveryArea;
  subtotal: number;
  status: OrderStatus;
};

type EtbCurrency = `ETB ${string}`;

function calculateDeliveryFee(area: DeliveryArea): number {
  switch (area) {
    case "Bole":
      return 45;
    case "Kirkos":
      return 55;
    case "Yeka":
      return 65;
    case "Arada":
      return 50;
  }
}

function formatCurrency(amount: number): EtbCurrency {
  return `ETB ${amount.toFixed(2)}`;
}

const order: FoodOrder = {
  id: "ORD-1001",
  customerName: "Mimi",
  deliveryArea: "Bole",
  subtotal: 850,
  status: "preparing",
};

const deliveryFee = calculateDeliveryFee(order.deliveryArea);
const total = order.subtotal + deliveryFee;

console.log(`Order ${order.id} for ${order.customerName}`);
console.log(`Status: ${order.status}`);
console.log(`Delivery area: ${order.deliveryArea}`);
console.log(`Delivery fee: ${formatCurrency(deliveryFee)}`);
console.log(`Total: ${formatCurrency(total)}`);
