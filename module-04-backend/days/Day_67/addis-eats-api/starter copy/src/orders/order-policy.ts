import { Injectable } from '@nestjs/common';
import type { AuthenticatedUser } from '../auth/auth.types.js';
import type { Order, OrderStatus } from './order.types.js';

@Injectable()
export class OrderPolicy {
  can(user: AuthenticatedUser, order: Order): boolean {
    return this.read(user, order);
  }

  read(user: AuthenticatedUser, order: Order): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

    return user.roles.some((role) => {
      switch (role) {
        case 'customer':
          return order.customerId === user.id;
        case 'restaurant':
          return (
            user.restaurantId !== undefined &&
            order.restaurantId === user.restaurantId
          );
        case 'courier':
          return order.courierId === user.id;
        default:
          return false;
      }
    });
  }

  cancel(user: AuthenticatedUser, order: Order): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

    return (
      user.roles.includes('customer') &&
      order.customerId === user.id &&
      (order.status === 'pending' || order.status === 'cancelled')
    );
  }

  updateStatus(
    user: AuthenticatedUser,
    order: Order,
    nextStatus: OrderStatus,
  ): boolean {
    if (user.roles.includes('staff')) {
      return true;
    }

    if (
      user.roles.includes('restaurant') &&
      user.restaurantId !== undefined &&
      order.restaurantId === user.restaurantId
    ) {
      return (
        (order.status === 'pending' && nextStatus === 'preparing') ||
        (order.status === 'preparing' && nextStatus === 'out-for-delivery') ||
        order.status === nextStatus
      );
    }

    return (
      user.roles.includes('courier') &&
      order.courierId === user.id &&
      ((order.status === 'out-for-delivery' && nextStatus === 'delivered') ||
        order.status === nextStatus)
    );
  }
}

export type OrderPolicyAction = 'read' | 'cancel' | 'updateStatus';
