import { Inject, Injectable } from "@nestjs/common";
import { OrderNotFoundError } from "./order.errors.js";
import {
  ORDER_REPOSITORY,
  type OrderRepository,
} from "./order.repository.js";
import type { Area, Order } from "./order.types.js";

@Injectable()
export class OrderService {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repository: OrderRepository,
  ) {}

  all(): Order[] {
    return this.repository.all();
  }

  find(id: number): Order {
    const order = this.repository.byId(id);
    if (order === undefined) {
      throw new OrderNotFoundError(id);
    }

    return order;
  }

  create(order: Omit<Order, "id">): Order {
    return this.repository.create(order);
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
