import { EventEmitter2 } from '@nestjs/event-emitter';
import { Test, type TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DishService } from '../src/dishes/dish.service.js';
import type { Dish } from '../src/dishes/dish.types.js';
import type { AuthenticatedUser } from '../src/auth/auth.types.js';
import { OrderPolicy } from '../src/orders/order-policy.js';
import {
  InMemoryOrderRepository,
  ORDER_REPOSITORY,
} from '../src/orders/order.repository.js';
import { OrderService } from '../src/orders/order.service.js';
import {
  DishRestaurantMismatchError,
  OrderTotalTooLargeError,
} from '../src/orders/order.errors.js';
import type { CreateOrderDto } from '../src/orders/dto/create-order.dto.js';
import { RestaurantService } from '../src/restaurants/restaurant.service.js';

describe('OrderService.create', () => {
  let moduleRef: TestingModule;
  let service: OrderService;
  let repository: InMemoryOrderRepository;
  let dishes: Dish[];

  const user: AuthenticatedUser = {
    id: 'customer-1',
    email: 'customer@example.test',
    roles: ['customer'],
  };

  beforeEach(async () => {
    dishes = [
      { id: 1, restaurantId: 1, name: 'Doro Wat', priceSantim: 85_000 },
      { id: 2, restaurantId: 1, name: 'Shiro', priceSantim: 15_000 },
      { id: 3, restaurantId: 2, name: 'Tibs', priceSantim: 120_000 },
    ];
    repository = new InMemoryOrderRepository();

    moduleRef = await Test.createTestingModule({
      providers: [
        OrderService,
        OrderPolicy,
        { provide: ORDER_REPOSITORY, useValue: repository },
        {
          provide: DishService,
          useValue: {
            find: vi.fn((id: number) => {
              const dish = dishes.find((candidate) => candidate.id === id);
              if (!dish) {
                throw new Error(`Unexpected dish ID: ${id}`);
              }
              return dish;
            }),
          },
        },
        {
          provide: RestaurantService,
          useValue: {
            find: vi.fn((id: number) => ({ id, name: `Restaurant ${id}` })),
            ensureAcceptingOrders: vi.fn(),
          },
        },
        {
          provide: PinoLogger,
          useValue: { setContext: vi.fn(), info: vi.fn() },
        },
        { provide: EventEmitter2, useValue: { emit: vi.fn() } },
      ],
    }).compile();

    service = moduleRef.get(OrderService);
  });

  afterEach(async () => {
    await moduleRef.close();
  });

  it('calculates line and order totals in santim', () => {
    const order = service.create(
      {
        customer: 'Mimi',
        area: 'Bole',
        restaurantId: 1,
        lines: [
          { dishId: 1, quantity: 2 },
          { dishId: 2, quantity: 3 },
        ],
        paymentMethod: 'cash',
      } satisfies CreateOrderDto,
      user,
    );

    expect(order.totalSantim).toBe(215_000);
    expect(order.lines).toMatchObject([
      { dishId: 1, quantity: 2, totalSantim: 170_000 },
      { dishId: 2, quantity: 3, totalSantim: 45_000 },
    ]);
    expect(repository.byId(order.id)).toEqual(order);
  });

  it('rejects a dish that belongs to a different restaurant', () => {
    expect(() =>
      service.create(
        {
          customer: 'Mimi',
          area: 'Bole',
          restaurantId: 1,
          lines: [{ dishId: 3, quantity: 1 }],
          paymentMethod: 'cash',
        } satisfies CreateOrderDto,
        user,
      ),
    ).toThrow(DishRestaurantMismatchError);

    expect(repository.all()).toEqual([]);
  });

  it('rejects an unsafe line total', () => {
    dishes[0] = {
      ...dishes[0],
      priceSantim: Number.MAX_SAFE_INTEGER,
    };

    expect(() =>
      service.create(
        {
          customer: 'Mimi',
          area: 'Bole',
          restaurantId: 1,
          lines: [{ dishId: 1, quantity: 2 }],
          paymentMethod: 'cash',
        } satisfies CreateOrderDto,
        user,
      ),
    ).toThrow(OrderTotalTooLargeError);

    expect(repository.all()).toEqual([]);
  });

  it('rejects an unsafe sum even when each line total is safe', () => {
    dishes[0] = { ...dishes[0], priceSantim: 4_600_000_000_000_000 };
    dishes[1] = { ...dishes[1], priceSantim: 4_600_000_000_000_000 };

    expect(() =>
      service.create(
        {
          customer: 'Mimi',
          area: 'Bole',
          restaurantId: 1,
          lines: [
            { dishId: 1, quantity: 1 },
            { dishId: 2, quantity: 1 },
          ],
          paymentMethod: 'cash',
        } satisfies CreateOrderDto,
        user,
      ),
    ).toThrow(OrderTotalTooLargeError);

    expect(repository.all()).toEqual([]);
  });
});
