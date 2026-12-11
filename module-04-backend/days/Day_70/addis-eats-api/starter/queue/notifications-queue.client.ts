import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { Queue } from 'bullmq';
import { Redis } from 'ioredis';
import { NOTIFICATIONS_QUEUE } from './queue.constants.js';
import { redisConnectionOptions } from './queue.connection.js';
import type { QueueJobData } from './queue.types.js';

@Injectable()
export class NotificationsQueueClient implements OnModuleInit, OnModuleDestroy {
  readonly redis = new Redis(
    process.env.REDIS_URL ?? 'redis://127.0.0.1:6379',
    { maxRetriesPerRequest: null },
  );
  readonly queue = new Queue<QueueJobData>(NOTIFICATIONS_QUEUE, {
    connection: redisConnectionOptions(),
    defaultJobOptions: {
      attempts: 5,
      backoff: { type: 'exponential', delay: 1_000 },
      removeOnComplete: true,
      removeOnFail: { age: 30 * 24 * 60 * 60, count: 1_000 },
    },
  });

  async onModuleInit(): Promise<void> {
    await Promise.all([this.queue.waitUntilReady(), this.redis.ping()]);
  }

  async onModuleDestroy(): Promise<void> {
    await Promise.all([this.queue.close(), this.redis.quit()]);
  }
}
