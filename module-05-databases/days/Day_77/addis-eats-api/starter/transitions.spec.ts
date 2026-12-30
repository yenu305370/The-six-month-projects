import { describe, expect, it } from 'vitest';
import { ORDER_STATUSES, type OrderStatus } from './src/orders/order.types.js';
import { canTransition } from './transitions.js';

const allowed: ReadonlySet<string> = new Set([
  'pending->pending',
  'pending->preparing',
  'pending->cancelled',
  'preparing->preparing',
  'preparing->out-for-delivery',
  'preparing->cancelled',
  'out-for-delivery->out-for-delivery',
  'out-for-delivery->delivered',
  'out-for-delivery->cancelled',
  'delivered->delivered',
  'cancelled->cancelled',
]);

const cases: readonly (readonly [OrderStatus, OrderStatus, boolean])[] =
  ORDER_STATUSES.flatMap((from) =>
    ORDER_STATUSES.map(
      (to) =>
        [from, to, allowed.has(`${from}->${to}`)] as const,
    ),
  );

describe('25 order status transitions', () => {
  it.each(cases)('%s -> %s = %s', (from, to, expected) => {
    expect(canTransition(from, to)).toBe(expected);
  });
});
