import { describe, expect, it } from 'vitest';
import { DishPolicy } from './src/dishes/dish-policy.js';

const dish = { id: 1, restaurantId: 7, name: 'Injera', priceSantim: 25000 };

describe('DishPolicy', () => {
  const policy = new DishPolicy();

  it.each([
    ['matching restaurant', ['restaurant'], 7, true],
    ['different restaurant', ['restaurant'], 8, false],
    ['staff', ['staff'], undefined, true],
    ['customer', ['customer'], 7, false],
    ['courier', ['courier'], 7, false],
    ['restaurant without restaurantId', ['restaurant'], undefined, false],
  ] as const)('%s', (_label, roles, restaurantId, expected) => {
    expect(
      policy.update(
        { id: 'u1', email: 'u1@example.test', roles: [...roles], restaurantId },
        dish,
      ),
    ).toBe(expected);
  });

  it.each([
    ['staff with customer role', ['staff', 'customer'], 99, true],
    ['restaurant and staff', ['restaurant', 'staff'], 99, true],
    ['customer and restaurant matching', ['customer', 'restaurant'], 7, true],
    ['customer and restaurant mismatch', ['customer', 'restaurant'], 8, false],
    ['empty roles', [], 7, false],
    ['restaurant id 0', ['restaurant'], 0, false],
  ] as const)('%s', (_label, roles, restaurantId, expected) => {
    expect(
      policy.update(
        { id: 'u2', email: 'u2@example.test', roles: [...roles], restaurantId },
        dish,
      ),
    ).toBe(expected);
  });
});
