import { createHash } from 'node:crypto';
import { Injectable } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import type { MailMessage } from '../mail/mailer.js';
import type { Order } from '../src/orders/order.types.js';
import type { OrderStatusChangedEvent } from '../events.js';
import { NotificationsService } from '../src/notifications/notifications.service.js';
import { NotificationsQueueClient } from './notifications-queue.client.js';
import {
  NOTIFICATION_ATTEMPTS,
  NOTIFICATION_BACKOFF_MS,
  ORPHAN_SWEEP_TIME_ZONE,
} from './queue.constants.js';
import type { NotificationJobData } from './queue.types.js';

function stableJobId(key: string): string {
  return `notification-${createHash('sha256').update(key).digest('hex')}`;
}

function notificationOptions(idempotencyKey: string) {
  return {
    jobId: stableJobId(idempotencyKey),
    attempts: NOTIFICATION_ATTEMPTS,
    backoff: { type: 'exponential' as const, delay: NOTIFICATION_BACKOFF_MS },
    removeOnComplete: true,
    removeOnFail: { age: 30 * 24 * 60 * 60, count: 1_000 },
  };
}

export function addisCalendarDate(date: Date): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: ORPHAN_SWEEP_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date);
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  return `${values.year}-${values.month}-${values.day}`;
}

@Injectable()
export class NotificationsProducer {
  constructor(
    private readonly client: NotificationsQueueClient,
    private readonly notifications: NotificationsService,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(NotificationsProducer.name);
  }

  async enqueueOrderConfirmation(
    order: Order,
    requestId: string,
  ): Promise<void> {
    const message = await this.notifications.createOrderConfirmation(order);
    await this.enqueueNotification('order-confirmation', message, requestId);
    this.logger.info(
      { orderId: order.id, requestId },
      'Order confirmation queued',
    );
  }

  async enqueueOrderStatusChanged(
    event: OrderStatusChangedEvent,
  ): Promise<void> {
    const message = await this.notifications.createOrderStatusUpdate(event);
    await this.enqueueNotification('order-status', message);
    this.logger.info(
      { orderId: event.orderId, status: event.status },
      'Order status notification queued',
    );
  }

  async enqueueTriage(message: MailMessage): Promise<void> {
    await this.enqueueNotification('triage', message);
  }

  async enqueueOrphanSweep(date = new Date()): Promise<string> {
    const scheduledDate = addisCalendarDate(date);
    const jobId = `sweep-orphans-${scheduledDate}`;
    await this.client.queue.add(
      'sweep-orphans',
      { kind: 'sweep-orphans', scheduledDate },
      {
        jobId,
        attempts: NOTIFICATION_ATTEMPTS,
        backoff: { type: 'exponential', delay: NOTIFICATION_BACKOFF_MS },
        removeOnComplete: true,
        removeOnFail: { age: 30 * 24 * 60 * 60, count: 1_000 },
      },
    );
    this.logger.info({ jobId, scheduledDate }, 'Orphan sweep queued');
    return jobId;
  }

  private async enqueueNotification(
    source: NotificationJobData['source'],
    message: MailMessage,
    requestId?: string,
  ): Promise<void> {
    await this.client.queue.add(
      'notification',
      {
        kind: 'notification',
        source,
        message,
        ...(requestId === undefined ? {} : { requestId }),
      },
      notificationOptions(message.idempotencyKey),
    );
  }
}
