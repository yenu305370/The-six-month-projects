import {
  BadRequestException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type {
  AuthenticatedRequest,
  AuthenticatedUser,
} from '../auth/auth.types.js';
import { CHECK_POLICY_KEY } from './check-policy.decorator.js';
import { OrderNotFoundError } from './order.errors.js';
import { OrderService } from './order.service.js';
import { OrderPolicy, type OrderPolicyAction } from './order-policy.js';
import { ORDER_STATUSES, type Order } from './order.types.js';

type OrderRequest = AuthenticatedRequest & { order?: Order };

@Injectable()
export class OrderPolicyGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly orders: OrderService,
    private readonly policy: OrderPolicy,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const action = this.reflector.getAllAndOverride<OrderPolicyAction>(
      CHECK_POLICY_KEY,
      [context.getHandler(), context.getClass()],
    );
    if (action === undefined) {
      return true;
    }

    const request = context.switchToHttp().getRequest<OrderRequest>();
    const rawId: unknown = request.params.id;
    if (typeof rawId !== 'string' || !/^\d+$/.test(rawId)) {
      throw new BadRequestException(
        'Validation failed (numeric string is expected)',
      );
    }

    const id = Number(rawId);
    if (!Number.isSafeInteger(id)) {
      throw new BadRequestException(
        'Validation failed (numeric string is expected)',
      );
    }

    const order = this.orders.find(id);
    request.order = order;

    const checks: Record<
      OrderPolicyAction,
      (user: AuthenticatedUser, order: Order) => boolean
    > = {
      read: (user, resource) => this.policy.read(user, resource),
      cancel: (user, resource) => this.policy.cancel(user, resource),
      updateStatus: (user, resource) => {
        const body: unknown = request.body;
        const requestedStatus =
          typeof body === 'object' && body !== null && 'status' in body
            ? body.status
            : undefined;
        const status = ORDER_STATUSES.find(
          (candidate) => candidate === requestedStatus,
        );
        if (status === undefined) {
          throw new BadRequestException('status: must be a valid order status');
        }

        return this.policy.updateStatus(user, resource, status);
      },
    };

    if (!checks[action](request.user, order)) {
      throw new OrderNotFoundError(id);
    }

    return true;
  }
}
