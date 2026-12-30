import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { DishPolicy } from './dish-policy.js';
import { DishService } from './dish.service.js';
import { CHECK_DISH_POLICY_KEY } from './check-dish-policy.decorator.js';
import type { DishPolicyAction } from './check-dish-policy.decorator.js';

@Injectable()
export class DishPolicyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly dishes: DishService,
    private readonly policy: DishPolicy,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const action = this.reflector.getAllAndOverride<DishPolicyAction>(
      CHECK_DISH_POLICY_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (action === undefined) {
      return true;
    }
    const request = context
      .switchToHttp()
      .getRequest<AuthenticatedRequest & { body?: { restaurantId?: unknown } }>();
    const requestedRestaurantId =
      request.body?.restaurantId === undefined
        ? undefined
        : this.readPositiveId(request.body.restaurantId);

    const allowed =
      action === 'create'
        ? requestedRestaurantId !== undefined &&
          this.policy.create(request.user, requestedRestaurantId)
        : this.canUpdate(request, requestedRestaurantId);

    if (!allowed) {
      throw new ForbiddenException('You cannot modify this dish.');
    }
    return true;
  }

  private canUpdate(
    request: AuthenticatedRequest & { body?: { restaurantId?: unknown } },
    requestedRestaurantId: number | undefined,
  ): boolean {
    if (
      request.body?.restaurantId !== undefined &&
      requestedRestaurantId === undefined
    ) {
      return false;
    }
    const id = this.readPositiveId(request.params.id);
    if (id === undefined) {
      return false;
    }
    const dish = this.dishes.find(id);
    return this.policy.update(request.user, dish, requestedRestaurantId);
  }

  private readPositiveId(value: unknown): number | undefined {
    const id = typeof value === 'number' ? value : Number(value);
    return Number.isSafeInteger(id) && id > 0 ? id : undefined;
  }
}
