import { Injectable } from '@nestjs/common';
import { seedRestaurants } from '../dishes/restaurants.seed.js';
import {
  RestaurantClosedError,
  RestaurantNotFoundError,
} from './restaurant.errors.js';
import type { Restaurant } from './restaurant.types.js';

@Injectable()
export class RestaurantService {
  private readonly closedRestaurantIds = new Set([4]);

  all(): readonly Restaurant[] {
    return seedRestaurants;
  }

  find(id: number): Restaurant {
    const restaurant = seedRestaurants.find((item) => item.id === id);
    if (restaurant === undefined) {
      throw new RestaurantNotFoundError(id);
    }

    return restaurant;
  }

  ensureAcceptingOrders(restaurant: Restaurant): void {
    if (this.closedRestaurantIds.has(restaurant.id)) {
      throw new RestaurantClosedError(restaurant.id);
    }
  }
}
