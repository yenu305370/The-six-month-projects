import { Inject, Injectable } from '@nestjs/common';
import { toPage, type Page } from '../../page.js';
import { OrderNotFoundError } from './order.errors.js';
import { ORDER_REPOSITORY, type OrderRepository } from './order.repository.js';
import type {
  FindOrdersQueryDto,
  OrderField,
} from './dto/find-orders-query.dto.js';
import type { Area, Order } from './order.types.js';

@Injectable()
export class OrderService {
  constructor(
    @Inject(ORDER_REPOSITORY)
    private readonly repository: OrderRepository,
  ) {}

  all(): Order[] {
    return this.repository.all();
  }

  list(query: FindOrdersQueryDto): Page<Partial<Order>> {
    const filtered = this.repository
      .all()
      .filter(
        (order) =>
          query.status === undefined || query.status.includes(order.status),
      )
      .filter(
        (order) => query.area === undefined || query.area.includes(order.area),
      );
    const descending = query.sort.startsWith('-');
    const sortField =
      query.sort === 'id' || query.sort === '-id'
        ? 'id'
        : query.sort === 'name' || query.sort === '-name'
          ? 'name'
          : 'totalSantim';
    const sorted = filtered.sort((left, right) => {
      const a = left[sortField];
      const b = right[sortField];
      const result =
        typeof a === 'string'
          ? a.localeCompare(String(b))
          : Number(a) - Number(b);
      return descending ? -result : result;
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

  find(id: number): Order {
    const order = this.repository.byId(id);
    if (order === undefined) {
      throw new OrderNotFoundError(id);
    }

    return order;
  }

  create(order: Omit<Order, 'id'>): Order {
    return this.repository.create(order);
  }

  updateStatus(id: number, status: Order['status']): Order {
    const order = this.repository.updateStatus(id, status);
    if (order === undefined) {
      throw new OrderNotFoundError(id);
    }

    return order;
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
