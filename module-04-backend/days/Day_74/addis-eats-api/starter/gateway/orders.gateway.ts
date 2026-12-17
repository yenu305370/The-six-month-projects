import {
  ConnectedSocket,
  MessageBody,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  WsException,
} from '@nestjs/websockets';
import { OnEvent } from '@nestjs/event-emitter';
import { UnauthorizedException } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import type {
  DefaultEventsMap,
  Server,
  Socket,
} from 'socket.io';
import type { AuthenticatedUser } from '../src/auth/auth.types.js';
import { OrderPolicy } from '../src/orders/order-policy.js';
import { OrderService } from '../src/orders/order.service.js';
import { readCorsOrigins } from '../src/configure-app.js';
import {
  DISH_UPDATED_EVENT,
  ORDER_STATUS_CHANGED_EVENT,
  type DishUpdatedEvent,
  type OrderStatusChangedEvent,
} from '../events.js';
import { WsAuthService } from './ws-auth.js';

const ORDER_WATCH_DENIED = 'Order not found or unavailable.';

type AuthenticatedSocket = Socket<
  DefaultEventsMap,
  DefaultEventsMap,
  DefaultEventsMap,
  { user?: AuthenticatedUser }
>;

@WebSocketGateway({
  namespace: '/orders',
  cors: {
    origin: readCorsOrigins(),
    credentials: true,
  },
})
export class OrdersGateway
  implements
    OnGatewayInit,
    OnGatewayConnection<AuthenticatedSocket>,
    OnGatewayDisconnect<AuthenticatedSocket>
{
  @WebSocketServer()
  private server!: Server;

  constructor(
    private readonly wsAuth: WsAuthService,
    private readonly orders: OrderService,
    private readonly policy: OrderPolicy,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(OrdersGateway.name);
  }

  afterInit(): void {
    this.logger.info('Orders WebSocket gateway initialized');
  }

  async handleConnection(client: AuthenticatedSocket): Promise<void> {
    let user: AuthenticatedUser;
    try {
      user = await this.wsAuth.authenticate(client.handshake.auth?.token);
    } catch (error) {
      if (!(error instanceof UnauthorizedException)) {
        throw error;
      }

      this.logger.warn({ socketId: client.id }, 'WebSocket auth rejected');
      client.disconnect(true);
      return;
    }

    client.data.user = user;
    await client.join(`user:${user.id}`);
    if (user.roles.includes('restaurant') && user.restaurantId !== undefined) {
      await client.join(`restaurant:${user.restaurantId}`);
      client.emit('restaurant:ready', { restaurantId: user.restaurantId });
    }

    this.logger.info(
      { socketId: client.id, userId: user.id },
      'WebSocket client connected',
    );
  }

  handleDisconnect(client: AuthenticatedSocket): void {
    this.logger.info(
      { socketId: client.id, userId: client.data.user?.id },
      'WebSocket client disconnected',
    );
  }

  @SubscribeMessage('watchOrder')
  async watchOrder(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() message: unknown,
  ): Promise<{ orderId: number; watching: true }> {
    const rawId =
      typeof message === 'object' && message !== null && 'orderId' in message
        ? message.orderId
        : undefined;
    let orderId = Number.NaN;
    if (typeof rawId === 'number') {
      orderId = rawId;
    } else if (typeof rawId === 'string' && /^\d+$/.test(rawId)) {
      orderId = Number(rawId);
    }
    const order = Number.isSafeInteger(orderId)
      ? this.orders.all().find((candidate) => candidate.id === orderId)
      : undefined;
    const user = client.data.user;

    if (!order || !user || !this.policy.can(user, order)) {
      throw new WsException({
        status: 'error',
        message: ORDER_WATCH_DENIED,
      });
    }

    await client.join(`order:${order.id}`);
    return { orderId: order.id, watching: true };
  }

  @OnEvent(ORDER_STATUS_CHANGED_EVENT)
  handleOrderStatusChanged(event: OrderStatusChangedEvent): void {
    this.server
      .to(`order:${event.orderId}`)
      .emit(ORDER_STATUS_CHANGED_EVENT, event);
  }

  @OnEvent(DISH_UPDATED_EVENT)
  handleDishUpdated(event: DishUpdatedEvent): void {
    this.server
      .to(`restaurant:${event.restaurantId}`)
      .emit(DISH_UPDATED_EVENT, event);
  }
}
