import { OrderNotFoundError } from "./order.errors.js";
import type { OrderRepository } from "./order.repository.js";
import type { Area, Order } from "./order.types.js";

export class OrderService {
  constructor(private readonly repository: OrderRepository) {}

  find(id: number): Order {
    const order = this.repository.byId(id);
    if (order === undefined) {
      throw new OrderNotFoundError(id);
    }

    return order;
  }

  feesByArea(): Record<Area, number> {
    return {
      Bole: 45,
      Kirkos: 55,
      Yeka: 65,
      Arada: 50,
    };
  }

  summarise<K extends keyof Order>(key: K): Order[K][] {
    return this.repository.all().map((order) => order[key]);
  }
}
