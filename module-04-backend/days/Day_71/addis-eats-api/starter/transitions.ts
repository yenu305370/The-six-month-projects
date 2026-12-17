import type { OrderStatus } from './src/orders/order.types.js';

export type TransitionTable = Record<
  OrderStatus,
  Readonly<Record<OrderStatus, boolean>>
>;

export const TRANSITIONS: TransitionTable = {
  pending: {
    pending: true,
    preparing: true,
    'out-for-delivery': false,
    delivered: false,
    cancelled: true,
  },
  preparing: {
    pending: false,
    preparing: true,
    'out-for-delivery': true,
    delivered: false,
    cancelled: true,
  },
  'out-for-delivery': {
    pending: false,
    preparing: false,
    'out-for-delivery': true,
    delivered: true,
    cancelled: true,
  },
  delivered: {
    pending: false,
    preparing: false,
    'out-for-delivery': false,
    delivered: true,
    cancelled: false,
  },
  cancelled: {
    pending: false,
    preparing: false,
    'out-for-delivery': false,
    delivered: false,
    cancelled: true,
  },
};

export function canTransition(
  from: OrderStatus,
  to: OrderStatus,
): boolean {
  return TRANSITIONS[from][to];
}
