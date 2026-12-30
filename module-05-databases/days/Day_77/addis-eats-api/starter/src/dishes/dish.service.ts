import { DishNotFoundError, RestaurantNotFoundError } from './dish.errors.js';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { DISH_UPDATED_EVENT, type DishUpdatedEvent } from '../../events.js';
import type { DishRepository } from './dish.repository.js';
import type { Dish, NewDish } from './dish.types.js';

export class DishService {
  constructor(
    private readonly repository: DishRepository,
    private readonly restaurantIds: ReadonlySet<number>,
    private readonly events: EventEmitter2,
  ) {}

  all(restaurantIds?: readonly number[]): Dish[] {
    const dishes = this.repository.all();
    return restaurantIds === undefined
      ? dishes
      : dishes.filter((dish) => restaurantIds.includes(dish.restaurantId));
  }

  find(id: number): Dish {
    const dish = this.repository.byId(id);
    if (dish === undefined) {
      throw new DishNotFoundError(id);
    }

    return dish;
  }

  create(dish: NewDish): Dish {
    if (!this.restaurantIds.has(dish.restaurantId)) {
      throw new RestaurantNotFoundError(dish.restaurantId);
    }

    return this.repository.create(dish);
  }

  update(
    id: number,
    changes: Partial<Omit<Dish, 'id'>>,
  ): Dish {
    if (
      changes.restaurantId !== undefined &&
      !this.restaurantIds.has(changes.restaurantId)
    ) {
      throw new RestaurantNotFoundError(changes.restaurantId);
    }
    const dish = this.repository.update(id, changes);
    if (dish === undefined) {
      throw new DishNotFoundError(id);
    }
    const event: DishUpdatedEvent = {
      dishId: dish.id,
      restaurantId: dish.restaurantId,
      name: dish.name,
      priceSantim: dish.priceSantim,
      updatedAt: new Date().toISOString(),
    };
    this.events.emit(DISH_UPDATED_EVENT, event);
    return dish;
  }
}
