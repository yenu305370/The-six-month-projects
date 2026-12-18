import type { Order, OrderStatus } from './src/orders/order.types.js';

export const ORDER_CREATED_EVENT = 'order.created' as const;
export const ORDER_STATUS_CHANGED_EVENT = 'order.status.changed' as const;
export const DISH_UPDATED_EVENT = 'dish.updated' as const;

export type OrderCreatedEvent = {
  order: Order;
  requestId: string;
};

export type OrderStatusChangedEvent = {
  orderId: number;
  customerId: string;
  restaurantId?: number;
  previousStatus: OrderStatus;
  status: OrderStatus;
  changedAt: string;
};

export type DishUpdatedEvent = {
  dishId: number;
  restaurantId: number;
  name: string;
  priceSantim: number;
  updatedAt: string;
};
