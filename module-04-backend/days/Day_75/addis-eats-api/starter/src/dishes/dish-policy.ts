import { Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import type { Dish } from './dish.types.js';

@Injectable()
export class DishPolicy {
  create(user: AuthenticatedUser, restaurantId: number): boolean {
    return (
      user.roles.includes('staff') ||
      (user.roles.includes('restaurant') &&
        user.restaurantId === restaurantId)
    );
  }

  update(
    user: AuthenticatedUser,
    dish: Dish,
    requestedRestaurantId?: number,
  ): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

    return (
      user.roles.includes('restaurant') &&
      user.restaurantId === dish.restaurantId &&
      (requestedRestaurantId === undefined ||
        requestedRestaurantId === dish.restaurantId)
    );
  }
}
