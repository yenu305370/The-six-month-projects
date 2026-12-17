import { EventEmitter2 } from '@nestjs/event-emitter';
import { PinoLogger } from 'nestjs-pino';
import { describe, expect, it, vi } from 'vitest';
import { seedOrders } from '../orders.seed.js';
import { ORDER_STATUS_CHANGED_EVENT } from '../events.js';
import { OrderPolicy } from '../src/orders/order-policy.js';
import {
  InMemoryOrderRepository,
  type OrderRepository,
} from '../src/orders/order.repository.js';
import { OrderService } from '../src/orders/order.service.js';
import type { DishService } from '../src/dishes/dish.service.js';
import type { RestaurantService } from '../src/restaurants/restaurant.service.js';

describe('OrderService domain events', () => {
  it('emits exactly one status event after a successful transition', () => {
    const repository = new InMemoryOrderRepository(seedOrders);
    const events = new EventEmitter2();
    const emit = vi.spyOn(events, 'emit');
    const logger = {
      setContext: vi.fn(),
      info: vi.fn(),
      error: vi.fn(),
    } as unknown as PinoLogger;
    const service = new OrderService(
      repository as OrderRepository,
      {} as DishService,
      {} as RestaurantService,
      logger,
      new OrderPolicy(),
      events,
    );
    const original = repository.byId(1001);
    if (!original) {
      throw new Error('Seed order 1001 is missing');
    }

    service.updateStatus(original, 'out-for-delivery');

    expect(emit).toHaveBeenCalledExactlyOnceWith(
      ORDER_STATUS_CHANGED_EVENT,
      expect.objectContaining({
        orderId: 1001,
        customerId: original.customerId,
        restaurantId: original.restaurantId,
        previousStatus: 'preparing',
        status: 'out-for-delivery',
      }),
    );
  });
});
