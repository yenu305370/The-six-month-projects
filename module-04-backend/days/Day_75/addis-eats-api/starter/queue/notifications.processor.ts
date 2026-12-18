import { randomUUID, createHash } from 'node:crypto';
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Worker, type Job } from 'bullmq';
import { PinoLogger } from 'nestjs-pino';
import { NotificationsService } from '../src/notifications/notifications.service.js';
import { NotificationsQueueClient } from './notifications-queue.client.js';
import { NOTIFICATIONS_QUEUE } from './queue.constants.js';
import { redisConnectionOptions } from './queue.connection.js';
import type { NotificationJobData, QueueJobData } from './queue.types.js';

const LOCK_TTL_MS = 60_000;

@Injectable()
export class NotificationsProcessor implements OnModuleInit, OnModuleDestroy {
  private worker?: Worker<QueueJobData>;

  constructor(
    private readonly client: NotificationsQueueClient,
    private readonly notifications: NotificationsService,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(NotificationsProcessor.name);
  }

  async onModuleInit(): Promise<void> {
    this.worker = new Worker<QueueJobData>(
      NOTIFICATIONS_QUEUE,
      (job) => this.processJob(job.data, job.id),
      { connection: redisConnectionOptions(), concurrency: 2 },
    );
    this.worker.on('completed', (job) => {
      this.logger.info(
        {
          jobId: job.id,
          name: job.name,
          attemptsMade: job.attemptsMade,
          requestId:
            job.data.kind === 'notification' ? job.data.requestId : undefined,
        },
        'Queue job completed',
      );
    });
    this.worker.on('failed', (job, error) => {
      this.logger.error(
        {
          jobId: job?.id,
          name: job?.name,
          attemptsMade: job?.attemptsMade,
          requestId:
            job?.data.kind === 'notification' ? job.data.requestId : undefined,
          error: error.message,
        },
        'Queue job attempt failed',
      );
    });
    await this.worker.waitUntilReady();
  }

  async onModuleDestroy(): Promise<void> {
    await this.worker?.close();
  }

  async processJob(data: QueueJobData, jobId?: string): Promise<void> {
    if (data.kind === 'notification') {
      await this.deliver(data, jobId);
      return;
    }

    await this.sweepOrphans(data.scheduledDate);
  }

  private async deliver(
    data: NotificationJobData,
    jobId?: string,
  ): Promise<void> {
    this.logger.info(
      { jobId, source: data.source, requestId: data.requestId },
      'Notification job started',
    );
    const digest = createHash('sha256')
      .update(data.message.idempotencyKey)
      .digest('hex');
    const redis = this.client.redis;
    const sentKey = `notifications:sent:${digest}`;
    const lockKey = `notifications:lock:${digest}`;
    const lockToken = randomUUID();

    if (await redis.get(sentKey)) {
      this.logger.info(
        { source: data.source, digest },
        'Duplicate notification skipped',
      );
      return;
    }

    const lock = await redis.set(lockKey, lockToken, 'PX', LOCK_TTL_MS, 'NX');
    if (lock !== 'OK') {
      throw new Error(
        'Notification with this idempotency key is already active.',
      );
    }

    try {
      if (await redis.get(sentKey)) {
        return;
      }
      await this.notifications.deliver(data.message, data.requestId);
      await redis.set(sentKey, 'sent');
    } finally {
      await redis.eval(
        "if redis.call('get', KEYS[1]) == ARGV[1] then return redis.call('del', KEYS[1]) else return 0 end",
        1,
        lockKey,
        lockToken,
      );
    }
  }

  private async sweepOrphans(scheduledDate: string): Promise<void> {
    const failed = await this.client.queue.getJobs(['failed'], 0, 999, true);
    const orphaned = failed.filter(
      (job): job is Job<NotificationJobData> =>
        job.data.kind === 'notification',
    );

    for (const job of orphaned) {
      const digest = createHash('sha256')
        .update(job.data.message.idempotencyKey)
        .digest('hex')
        .slice(0, 20);
      await this.client.queue.add('notification', job.data, {
        jobId: `orphan-${scheduledDate}-${digest}`,
        attempts: 5,
        backoff: { type: 'exponential', delay: 1_000 },
        removeOnComplete: true,
        removeOnFail: { age: 30 * 24 * 60 * 60, count: 1_000 },
      });
    }

    this.logger.info(
      {
        scheduledDate,
        failedCount: failed.length,
        requeuedCount: orphaned.length,
      },
      'Orphan notification sweep completed',
    );
  }
}
