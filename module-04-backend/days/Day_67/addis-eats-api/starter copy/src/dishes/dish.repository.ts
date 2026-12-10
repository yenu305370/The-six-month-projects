import type { Dish, NewDish } from './dish.types.js';

export const DISH_REPOSITORY = Symbol('DISH_REPOSITORY');

export interface DishRepository {
  all(): Dish[];
  byId(id: number): Dish | undefined;
  create(dish: NewDish): Dish;
}

export class InMemoryDishRepository implements DishRepository {
  private readonly dishes: Map<number, Dish>;
  private nextId: number;

  constructor(dishes: readonly Dish[] = []) {
    this.dishes = new Map(dishes.map((dish) => [dish.id, dish]));
    this.nextId = Math.max(0, ...this.dishes.keys()) + 1;
  }

  all(): Dish[] {
    return [...this.dishes.values()];
  }

  byId(id: number): Dish | undefined {
    return this.dishes.get(id);
  }

  create(dish: NewDish): Dish {
    const createdDish: Dish = { ...dish, id: this.nextId };
    this.dishes.set(this.nextId, createdDish);
    this.nextId += 1;
    return createdDish;
  }
}
