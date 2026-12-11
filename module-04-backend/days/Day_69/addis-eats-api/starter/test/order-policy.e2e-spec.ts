import { describe, expect, it } from 'vitest';
import type { AuthenticatedUser } from '../src/auth/auth.types.js';
import { OrderPolicy } from '../src/orders/order-policy.js';
import type { Order } from '../src/orders/order.types.js';
import { seedOrders } from '../orders.seed.js';

const policy = new OrderPolicy();

function seedOrder(id: number): Order {
  const order = seedOrders.find((candidate) => candidate.id === id);
  if (order === undefined) {
    throw new Error(`Missing seeded order ${id}`);
  }
  return order;
}

function user(
  id: string,
  roles: AuthenticatedUser['roles'],
  restaurantId?: number,
): AuthenticatedUser {
  return {
    id,
    email: `${id}@example.test`,
    roles,
    ...(restaurantId === undefined ? {} : { restaurantId }),
  };
}

describe('OrderPolicy', () => {
  it('lets staff bypass all order policies', () => {
    const staff = user('seed-staff', ['staff']);
    const pendingOrder = seedOrder(1005);

    expect(policy.read(staff, pendingOrder)).toBe(true);
    expect(policy.cancel(staff, pendingOrder)).toBe(true);
    expect(policy.updateStatus(staff, pendingOrder, 'preparing')).toBe(true);
  });

  it('lets a customer read their own order', () => {
    expect(
      policy.read(user('seed-customer-1', ['customer']), seedOrder(1001)),
    ).toBe(true);
  });

  it("refuses a customer who reads another customer's order", () => {
    expect(
      policy.read(user('seed-customer-2', ['customer']), seedOrder(1001)),
    ).toBe(false);
  });

  it('refuses restaurant reads outside the user’s restaurant', () => {
    const restaurant = user('seed-restaurant-1', ['restaurant'], 1);

    expect(policy.read(restaurant, seedOrder(1004))).toBe(true);
    expect(policy.read(restaurant, seedOrder(1002))).toBe(false);
  });

  it('allows only the owning customer to cancel a pending order', () => {
    const customer = user('seed-customer-1', ['customer']);

    expect(policy.cancel(customer, seedOrder(1005))).toBe(true);
    expect(
      policy.cancel(user('seed-customer-2', ['customer']), seedOrder(1005)),
    ).toBe(false);
    expect(policy.cancel(customer, seedOrder(1001))).toBe(false);
  });

  it('refuses status changes by customers and unassigned couriers', () => {
    const deliveryOrder = seedOrder(1003);

    expect(
      policy.updateStatus(
        user('seed-courier-1', ['courier']),
        deliveryOrder,
        'delivered',
      ),
    ).toBe(true);
    expect(
      policy.updateStatus(
        user('other-courier', ['courier']),
        deliveryOrder,
        'delivered',
      ),
    ).toBe(false);
    expect(
      policy.updateStatus(
        user('seed-customer-2', ['customer']),
        deliveryOrder,
        'delivered',
      ),
    ).toBe(false);
  });
});
