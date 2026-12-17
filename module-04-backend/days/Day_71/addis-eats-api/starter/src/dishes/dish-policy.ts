import { Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import type { Dish } from './dish.types.js';

@Injectable()
export class DishPolicy {
  update(user: AuthenticatedUser, dish: Dish): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

    return (
      user.roles.includes('restaurant') &&
      user.restaurantId !== undefined &&
      user.restaurantId === dish.restaurantId
    );
  }
}
