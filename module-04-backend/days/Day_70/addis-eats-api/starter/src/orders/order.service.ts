import {
  forwardRef,
  Inject,
  Injectable,
  Optional,
  ServiceUnavailableException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { PinoLogger } from 'nestjs-pino';
import { DishService } from '../dishes/dish.service.js';
import { RestaurantService } from '../restaurants/restaurant.service.js';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import { toPage, type Page } from '../../page.js';
import {
  DishRestaurantMismatchError,
  InvalidOrderTransitionError,
  OrderNotFoundError,
  OrderTotalTooLargeError,
} from './order.errors.js';
import { ORDER_REPOSITORY, type OrderRepository } from './order.repository.js';
import type { CreateOrderDto } from './dto/create-order.dto.js';
import type {
  FindOrdersQueryDto,
  OrderField,
} from './dto/find-orders-query.dto.js';
import type { Area, Order, OrderStatus } from './order.types.js';
import { OrderPolicy } from './order-policy.js';
import { NotificationsProducer } from '../../queue/notifications.producer.js';
import {
  ORDER_STATUS_CHANGED_EVENT,
  type OrderStatusChangedEvent,
} from '../../events.js';

const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> =
  {
    pending: ['preparing', 'cancelled'],
    preparing: ['out-for-delivery', 'cancelled'],
    'out-for-delivery': ['delivered', 'cancelled'],
    delivered: [],
    cancelled: [],
  };

const ORDER_SORT_FIELDS: Record<
  FindOrdersQueryDto['sort'],
  'id' | 'name' | 'totalSantim'
> = {
  id: 'id',
  '-id': 'id',
  name: 'name',
  '-name': 'name',
  totalSantim: 'totalSantim',
  '-totalSantim': 'totalSantim',
};

@Injectable()
export class OrderService {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repository: OrderRepository,
    private readonly dishService: DishService,
    @Inject(forwardRef(() => RestaurantService))
    private readonly restaurantService: RestaurantService,
    private readonly logger: PinoLogger,
    private readonly orderPolicy: OrderPolicy,
    private readonly events: EventEmitter2,
    @Optional()
    private readonly notifications?: NotificationsProducer,
  ) {
    this.logger.setContext(OrderService.name);
  }

  all(): Order[] {
    return this.repository.all();
  }

  list(
    query: FindOrdersQueryDto,
    user: AuthenticatedUser,
  ): Page<Partial<Order>> {
    const filtered = this.repository
      .all()
      .filter((order) => this.orderPolicy.read(user, order))
      .filter(
        (order) =>
          query.status === undefined || query.status.includes(order.status),
      )
      .filter(
        (order) => query.area === undefined || query.area.includes(order.area),
      );
    const sortField = ORDER_SORT_FIELDS[query.sort];
    const sortDirection = query.sort.startsWith('-') ? -1 : 1;
    const sorted = filtered.sort((left, right) => {
      const leftValue = left[sortField];
      const rightValue = right[sortField];
      if (typeof leftValue === 'string' && typeof rightValue === 'string') {
        return sortDirection * leftValue.localeCompare(rightValue);
      }
      if (typeof leftValue === 'number' && typeof rightValue === 'number') {
        return sortDirection * (leftValue - rightValue);
      }

      throw new TypeError(`Cannot sort orders by "${sortField}".`);
    });
    const page = toPage(sorted, query.limit, query.offset);

    return {
      ...page,
      data:
        query.fields === undefined
          ? page.data
          : page.data.map((order) =>
              Object.fromEntries(
                query.fields?.map((field: OrderField) => [
                  field,
                  order[field],
                ]) ?? [],
              ),
            ),
    };
  }

  byRestaurantArea(area: Area): Page<Order> {
    return toPage(this.repository.all().filter((order) => order.area === area));
  }

  byArea(area: Area, user: AuthenticatedUser): Page<Order> {
    return toPage(
      this.repository
        .all()
        .filter((order) => this.orderPolicy.read(user, order))
        .filter((order) => order.area === area),
    );
  }

  find(id: number): Order {
    const order = this.repository.byId(id);
    if (order === undefined) {
      throw new OrderNotFoundError(id);
    }

    return order;
  }

  async create(dto: CreateOrderDto, user: AuthenticatedUser): Promise<Order> {
    const restaurant = this.restaurantService.find(dto.restaurantId);
    const dishes = dto.lines.map((line) => this.dishService.find(line.dishId));

    this.restaurantService.ensureAcceptingOrders(restaurant);

    for (const [index, dish] of dishes.entries()) {
      if (dish.restaurantId !== restaurant.id) {
        throw new DishRestaurantMismatchError(
          dto.lines[index].dishId,
          restaurant.id,
        );
      }
    }

    const lines = dto.lines.map((line, index) => {
      const dish = dishes[index];
      const lineTotalSantim = dish.priceSantim * line.quantity;
      if (!Number.isSafeInteger(lineTotalSantim)) {
        throw new OrderTotalTooLargeError();
      }

      return {
        dishId: dish.id,
        quantity: line.quantity,
        dish: { name: dish.name, priceSantim: dish.priceSantim },
        totalSantim: lineTotalSantim,
      };
    });
    const totalSantim = lines.reduce(
      (total, line) => total + line.totalSantim,
      0,
    );
    if (!Number.isSafeInteger(totalSantim)) {
      throw new OrderTotalTooLargeError();
    }

    const firstLine = lines[0];
    const order = this.repository.create({
      customerId: user.id,
      name: dto.customer,
      ...(dto.teleBirrPhone === undefined ? {} : { phone: dto.teleBirrPhone }),
      dish: {
        name: firstLine.dish.name,
        price: firstLine.dish.priceSantim / 100,
      },
      area: dto.area,
      restaurantId: restaurant.id,
      lines,
      paymentMethod: dto.paymentMethod,
      totalSantim,
      status: 'pending',
    });
    this.logger.info(
      { orderId: order.id, restaurantId: restaurant.id },
      'Order created',
    );
    if (this.notifications) {
      try {
        await this.notifications.enqueueOrderConfirmation(order);
      } catch (error) {
        this.repository.delete(order.id);
        this.logger.error(
          { orderId: order.id, error },
          'Order confirmation could not be queued; order creation rolled back',
        );
        throw new ServiceUnavailableException(
          'Order notifications are temporarily unavailable.',
        );
      }
    }
    return order;
  }

  updateStatus(currentOrder: Order, status: Order['status']): Order {
    if (currentOrder.status === status) {
      return currentOrder;
    }
    if (!ALLOWED_STATUS_TRANSITIONS[currentOrder.status].includes(status)) {
      throw new InvalidOrderTransitionError(currentOrder.status, status);
    }

    const order = this.repository.updateStatus(currentOrder.id, status);
    if (order === undefined) {
      throw new OrderNotFoundError(currentOrder.id);
    }

    this.emitStatusChanged(currentOrder, order);
    return order;
  }

  cancel(currentOrder: Order): Order {
    if (currentOrder.status === 'cancelled') {
      return currentOrder;
    }
    if (
      !ALLOWED_STATUS_TRANSITIONS[currentOrder.status].includes('cancelled')
    ) {
      throw new InvalidOrderTransitionError(currentOrder.status, 'cancelled');
    }

    const order = this.repository.updateStatus(currentOrder.id, 'cancelled');
    if (order === undefined) {
      throw new OrderNotFoundError(currentOrder.id);
    }

    this.emitStatusChanged(currentOrder, order);
    return order;
  }

  private emitStatusChanged(previous: Order, current: Order): void {
    const event: OrderStatusChangedEvent = {
      orderId: current.id,
      previousStatus: previous.status,
      status: current.status,
      changedAt: new Date().toISOString(),
    };
    this.events.emit(ORDER_STATUS_CHANGED_EVENT, event);
  }

  delete(id: number): void {
    this.repository.delete(id);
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
