export { RestaurantNotFoundError } from '../dishes/dish.errors.js';

export class RestaurantClosedError extends Error {
  constructor(public readonly id: number) {
    super(`Restaurant ${id} is not accepting orders right now. Choose another restaurant.`);
    this.name = 'RestaurantClosedError';
  }
}
