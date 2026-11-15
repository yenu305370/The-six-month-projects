import { Injectable } from '@nestjs/common';
import { seedRestaurants } from '../dishes/restaurants.seed.js';
import { RestaurantNotFoundError } from './restaurant.errors.js';
import type { Restaurant } from './restaurant.types.js';

@Injectable()
export class RestaurantService {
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
}
