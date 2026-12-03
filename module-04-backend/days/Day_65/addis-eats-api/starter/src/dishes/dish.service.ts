import { DishNotFoundError, RestaurantNotFoundError } from './dish.errors.js';
import type { DishRepository } from './dish.repository.js';
import type { Dish, NewDish } from './dish.types.js';

export class DishService {
  constructor(
    private readonly repository: DishRepository,
    private readonly restaurantIds: ReadonlySet<number>,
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
}
