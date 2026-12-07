import type { OrderStatus } from './src/orders/order.types.js';

export const ORDER_STATUS_CHANGED_EVENT = 'order.status.changed' as const;

export type OrderStatusChangedEvent = {
  orderId: number;
  previousStatus: OrderStatus;
  status: OrderStatus;
  changedAt: string;
};
