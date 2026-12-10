import type { Order } from './order.types.js';

export const ORDER_REPOSITORY = Symbol('ORDER_REPOSITORY');

export interface OrderRepository {
  byId(id: number): Order | undefined;
  all(): Order[];
  create(order: Omit<Order, 'id'>): Order;
  updateStatus(id: number, status: Order['status']): Order | undefined;
  delete(id: number): boolean;
}

export class InMemoryOrderRepository implements OrderRepository {
  private readonly orders: Map<number, Order>;
  private nextId: number;

  constructor(orders: readonly Order[] = []) {
    this.orders = new Map(orders.map((order) => [order.id, order]));
    this.nextId = Math.max(0, ...this.orders.keys()) + 1;
  }

  byId(id: number): Order | undefined {
    return this.orders.get(id);
  }

  all(): Order[] {
    return [...this.orders.values()];
  }

  create(order: Omit<Order, 'id'>): Order {
    const createdOrder: Order = { ...order, id: this.nextId };
    this.orders.set(this.nextId, createdOrder);
    this.nextId += 1;
    return createdOrder;
  }

  updateStatus(id: number, status: Order['status']): Order | undefined {
    const order = this.orders.get(id);
    if (order === undefined) {
      return undefined;
    }

    const updatedOrder: Order = { ...order, status };
    this.orders.set(id, updatedOrder);
    return updatedOrder;
  }

  delete(id: number): boolean {
    return this.orders.delete(id);
  }
}
