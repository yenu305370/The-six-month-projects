import { createHash } from 'node:crypto';
import type { Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';
import { describe, expect, it, vi } from 'vitest';
import type { MailMessage } from '../mail/mailer.js';
import { NotificationsService } from '../src/notifications/notifications.service.js';
import { NotificationsQueueClient } from '../queue/notifications-queue.client.js';
import {
  NotificationsProducer,
  addisCalendarDate,
} from '../queue/notifications.producer.js';
import { NotificationsProcessor } from '../queue/notifications.processor.js';
import { OrderNotificationsListener } from '../queue/order-notifications.listener.js';
import type { QueueJobData } from '../queue/queue.types.js';
import type { OrderStatusChangedEvent } from '../events.js';
import type { Order } from '../src/orders/order.types.js';

const logger = {
  setContext: vi.fn(),
  info: vi.fn(),
  error: vi.fn(),
} as unknown as PinoLogger;

const triageMessage: MailMessage = {
  to: 'triage@example.test',
  subject: 'Incident triage',
  html: '<p>triage</p>',
  text: 'triage',
  idempotencyKey: 'triage-incident-42',
};

describe('notification queue', () => {
  it('deduplicates triage enqueue requests and uses five exponential attempts', async () => {
    const add = vi.fn().mockResolvedValue(undefined);
    const client = {
      queue: { add },
    } as unknown as NotificationsQueueClient;
    const service = {} as NotificationsService;
    const producer = new NotificationsProducer(client, service, logger);

    await producer.enqueueTriage(triageMessage);
    await producer.enqueueTriage(triageMessage);

    expect(add).toHaveBeenCalledTimes(2);
    const firstOptions = add.mock.calls[0][2];
    const secondOptions = add.mock.calls[1][2];
    expect(firstOptions).toMatchObject({
      jobId: `notification-${createHash('sha256')
        .update(triageMessage.idempotencyKey)
        .digest('hex')}`,
      attempts: 5,
      backoff: { type: 'exponential', delay: 1_000 },
    });
    expect(secondOptions).toEqual(firstOptions);
    expect(add.mock.calls[0][1]).toMatchObject({
      kind: 'notification',
      source: 'triage',
      message: triageMessage,
    });
  });

  it('carries the HTTP correlation ID into an order notification job', async () => {
    const requestId = '95d420d0-bcc7-46ab-b8c1-cab76705ea65';
    const order: Order = {
      id: 501,
      customerId: 'customer-1',
      name: 'Test order',
      dish: { name: 'Shiro', priceSantim: 25000 },
      area: 'Bole',
      restaurantId: 1,
      totalSantim: 25000,
      status: 'pending',
    };
    const add = vi.fn().mockResolvedValue(undefined);
    const client = {
      queue: { add },
    } as unknown as NotificationsQueueClient;
    const notifications = {
      createOrderConfirmation: vi.fn().mockResolvedValue(triageMessage),
    } as unknown as NotificationsService;
    const producer = new NotificationsProducer(client, notifications, logger);

    await producer.enqueueOrderConfirmation(order, requestId);

    expect(add).toHaveBeenCalledWith(
      'notification',
      expect.objectContaining({
        kind: 'notification',
        source: 'order-confirmation',
        requestId,
        message: triageMessage,
      }),
      expect.any(Object),
    );
  });

  it('uses the Addis Ababa calendar date in the sweep job ID', () => {
    const justAfterMidnightInAddis = new Date('2026-12-09T21:05:00.000Z');
    expect(addisCalendarDate(justAfterMidnightInAddis)).toBe('2026-12-10');
  });

  it('queues order creation and status notifications from domain events', async () => {
    const requestId = '95d420d0-bcc7-46ab-b8c1-cab76705ea65';
    const order: Order = {
      id: 501,
      customerId: 'customer-1',
      name: 'Test order',
      dish: { name: 'Shiro', priceSantim: 25000 },
      area: 'Bole',
      restaurantId: 1,
      totalSantim: 25000,
      status: 'pending',
    };
    const statusChange: OrderStatusChangedEvent = {
      orderId: order.id,
      customerId: order.customerId,
      restaurantId: order.restaurantId,
      previousStatus: 'pending',
      status: 'preparing',
      changedAt: '2026-12-17T12:00:00.000Z',
    };
    const producer = {
      enqueueOrderConfirmation: vi.fn().mockResolvedValue(undefined),
      enqueueOrderStatusChanged: vi.fn().mockResolvedValue(undefined),
    };
    const listener = new OrderNotificationsListener(
      logger,
      producer as unknown as NotificationsProducer,
    );

    await listener.onOrderCreated({ order, requestId });
    await listener.onOrderStatusChanged(statusChange);

    expect(producer.enqueueOrderConfirmation).toHaveBeenCalledExactlyOnceWith(
      order,
      requestId,
    );
    expect(producer.enqueueOrderStatusChanged).toHaveBeenCalledExactlyOnceWith(
      statusChange,
    );
  });

  it('logs queue failures without rejecting the domain-event handler', async () => {
    const errorLog = vi.fn();
    const info = vi.fn();
    const testLogger = {
      setContext: vi.fn(),
      info,
      error: errorLog,
    } as unknown as PinoLogger;
    const producer = {
      enqueueOrderStatusChanged: vi
        .fn()
        .mockRejectedValue(new Error('queue unavailable')),
    };
    const listener = new OrderNotificationsListener(
      testLogger,
      producer as unknown as NotificationsProducer,
    );

    await expect(
      listener.onOrderStatusChanged({
        orderId: 501,
        customerId: 'customer-1',
        restaurantId: 1,
        previousStatus: 'pending',
        status: 'preparing',
        changedAt: '2026-12-17T12:00:00.000Z',
      }),
    ).resolves.toBeUndefined();
    expect(errorLog).toHaveBeenCalledWith(
      expect.objectContaining({ error: 'queue unavailable', orderId: 501 }),
      'Order notification could not be queued',
    );
  });

  it('writes a worker-side idempotency mark and skips duplicate deliveries', async () => {
    const requestId = '95d420d0-bcc7-46ab-b8c1-cab76705ea65';
    const state = new Map<string, string>();
    const redis = {
      get: vi.fn(async (key: string) => state.get(key) ?? null),
      set: vi.fn(
        async (key: string, value: string, ...options: (string | number)[]) => {
          if (options.includes('NX') && state.has(key)) {
            return null;
          }
          state.set(key, value);
          return 'OK';
        },
      ),
      eval: vi.fn(
        async (
          _script: string,
          _keyCount: number,
          key: string,
          token: string,
        ) => {
          if (state.get(key) === token) {
            state.delete(key);
          }
          return 1;
        },
      ),
    };
    const queue = { getJobs: vi.fn(), add: vi.fn() };
    const client = { redis, queue } as unknown as NotificationsQueueClient;
    const delivery = { deliver: vi.fn().mockResolvedValue(undefined) };
    const info = vi.fn();
    const testLogger = {
      setContext: vi.fn(),
      info,
      error: vi.fn(),
    } as unknown as PinoLogger;
    const processor = new NotificationsProcessor(
      client,
      delivery as unknown as NotificationsService,
      testLogger,
    );
    const notification: QueueJobData = {
      kind: 'notification',
      source: 'triage',
      message: triageMessage,
      requestId,
    };

    await processor.processJob(notification);
    await processor.processJob(notification);

    const digest = createHash('sha256')
      .update(triageMessage.idempotencyKey)
      .digest('hex');
    expect(delivery.deliver).toHaveBeenCalledTimes(1);
    expect(delivery.deliver).toHaveBeenCalledWith(triageMessage, requestId);
    expect(state.get(`notifications:sent:${digest}`)).toBe('sent');
    expect(info).toHaveBeenCalledWith(
      expect.objectContaining({ requestId }),
      'Notification job started',
    );
  });

  it('re-enqueues exhausted notification jobs from the sweep worker', async () => {
    const failedNotification = {
      id: 'notification-old',
      data: {
        kind: 'notification',
        source: 'triage',
        message: triageMessage,
      },
    } as Job<QueueJobData>;
    const add = vi.fn().mockResolvedValue(undefined);
    const client = {
      redis: {},
      queue: {
        add,
        getJobs: vi.fn().mockResolvedValue([failedNotification]),
      },
    } as unknown as NotificationsQueueClient;
    const processor = new NotificationsProcessor(
      client,
      { deliver: vi.fn() } as unknown as NotificationsService,
      logger,
    );

    await processor.processJob({
      kind: 'sweep-orphans',
      scheduledDate: '2026-12-13',
    });

    expect(add).toHaveBeenCalledWith(
      'notification',
      failedNotification.data,
      expect.objectContaining({
        jobId: expect.stringMatching(/^orphan-2026-12-13-/),
        attempts: 5,
      }),
    );
  });
});
