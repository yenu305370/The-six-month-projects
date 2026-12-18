import type { Dish, NewDish } from './dish.types.js';

export const DISH_REPOSITORY = Symbol('DISH_REPOSITORY');

export interface DishRepository {
  all(): Dish[];
  byId(id: number): Dish | undefined;
  create(dish: NewDish): Dish;
  update(id: number, changes: Partial<Omit<Dish, 'id'>>): Dish | undefined;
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

  update(id: number, changes: Partial<Omit<Dish, 'id'>>): Dish | undefined {
    const current = this.dishes.get(id);
    if (!current) {
      return undefined;
    }
    const updated: Dish = {
      ...current,
      ...(changes.name === undefined ? {} : { name: changes.name }),
      ...(changes.priceSantim === undefined
        ? {}
        : { priceSantim: changes.priceSantim }),
      ...(changes.restaurantId === undefined
        ? {}
        : { restaurantId: changes.restaurantId }),
    };
    this.dishes.set(id, updated);
    return updated;
  }
}
