import {
  InMemoryOrderRepository,
  OrderService,
  type Area,
} from "./src/orders/index.js";
import { seedOrders } from "./seed-orders.js";

const repository = new InMemoryOrderRepository(seedOrders);
const service = new OrderService(repository);

const fees: Record<Area, number> = service.feesByArea();
const names: string[] = service.summarise("name");

console.log("Fees by area:", fees);
console.log("Order names:", names);
console.log("Order 1001:", service.find(1001));
