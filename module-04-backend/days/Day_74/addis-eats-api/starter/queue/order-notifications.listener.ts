import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import { PinoLogger } from 'nestjs-pino';
import {
  ORDER_CREATED_EVENT,
  ORDER_STATUS_CHANGED_EVENT,
  type OrderCreatedEvent,
  type OrderStatusChangedEvent,
} from '../events.js';
import { NotificationsProducer } from './notifications.producer.js';

@Injectable()
export class OrderNotificationsListener {
  constructor(
    private readonly logger: PinoLogger,
    private readonly producer: NotificationsProducer,
  ) {
    this.logger.setContext(OrderNotificationsListener.name);
  }

  @OnEvent(ORDER_CREATED_EVENT, { async: true })
  async onOrderCreated(event: OrderCreatedEvent): Promise<void> {
    await this.enqueue(
      () =>
        this.producer.enqueueOrderConfirmation(event.order, event.requestId),
      {
        orderId: event.order.id,
        requestId: event.requestId,
        event: ORDER_CREATED_EVENT,
      },
    );
  }

  @OnEvent(ORDER_STATUS_CHANGED_EVENT, { async: true })
  async onOrderStatusChanged(event: OrderStatusChangedEvent): Promise<void> {
    await this.enqueue(() => this.producer.enqueueOrderStatusChanged(event), {
      orderId: event.orderId,
      event: ORDER_STATUS_CHANGED_EVENT,
    });
  }

  private async enqueue(
    operation: () => Promise<void>,
    context: { orderId: number; event: string; requestId?: string },
  ): Promise<void> {
    try {
      await operation();
    } catch (error) {
      this.logger.error(
        {
          ...context,
          error: error instanceof Error ? error.message : String(error),
        },
        'Order notification could not be queued',
      );
    }
  }
}
