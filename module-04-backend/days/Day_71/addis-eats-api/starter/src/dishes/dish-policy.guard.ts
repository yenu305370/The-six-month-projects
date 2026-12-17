import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedRequest } from '../auth/auth.types.js';
import { DishNotFoundError } from './dish.errors.js';
import { DishPolicy } from './dish-policy.js';
import { DishService } from './dish.service.js';
import { CHECK_DISH_POLICY_KEY } from './check-dish-policy.decorator.js';

@Injectable()
export class DishPolicyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly dishes: DishService,
    private readonly policy: DishPolicy,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const checkPolicy = this.reflector.getAllAndOverride<boolean>(
      CHECK_DISH_POLICY_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (!checkPolicy) {
      return true;
    }
    const request = context.switchToHttp().getRequest<
      AuthenticatedRequest & { dish?: ReturnType<DishService['find']> }
    >();
    const rawId: unknown = request.params.id;
    if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
      return false;
    }

    const id = Number(rawId);
    if (!Number.isSafeInteger(id)) {
      return false;
    }

    let dish: ReturnType<DishService['find']>;
    try {
      dish = this.dishes.find(id);
    } catch (error) {
      if (error instanceof DishNotFoundError) {
        throw error;
      }
      throw error;
    }
    request.dish = dish;
    return this.policy.update(request.user, dish);
  }
}
