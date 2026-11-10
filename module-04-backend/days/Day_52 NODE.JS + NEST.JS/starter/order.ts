import sampleOrders from "./sample-orders.json";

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

function isDeliveryArea(value: unknown): value is DeliveryArea {
  return (
    value === "Bole" ||
    value === "Kirkos" ||
    value === "Yeka" ||
    value === "Arada"
  );
}

function isOrderStatus(value: unknown): value is OrderStatus {
  return (
    value === "pending" ||
    value === "preparing" ||
    value === "out-for-delivery" ||
    value === "delivered" ||
    value === "cancelled"
  );
}

function isFoodOrder(value: unknown): value is FoodOrder {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const order = value as Record<string, unknown>;
  return (
    typeof order.id === "string" &&
    typeof order.customerName === "string" &&
    isDeliveryArea(order.deliveryArea) &&
    typeof order.subtotal === "number" &&
    isOrderStatus(order.status)
  );
}

function loadOrders(data: unknown): FoodOrder[] {
  if (!Array.isArray(data)) {
    throw new Error("Sample orders must be an array.");
  }

  return data.map((order: unknown, index: number) => {
    if (!isFoodOrder(order)) {
      throw new Error(`Sample order at index ${index} is invalid.`);
    }

    return order;
  });
}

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

const orders = loadOrders(sampleOrders);

for (const order of orders) {
  const deliveryFee = calculateDeliveryFee(order.deliveryArea);
  const total = order.subtotal + deliveryFee;

  console.log(
    `${order.id} | ${order.customerName} | ${order.status} | ` +
      `${formatCurrency(total)}`,
  );
}
