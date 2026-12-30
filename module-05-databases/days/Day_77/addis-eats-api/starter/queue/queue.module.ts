import { Module } from '@nestjs/common';
import { ScheduleModule } from '@nestjs/schedule';
import { NotificationsModule } from '../src/notifications/notifications.module.js';
import { NotificationsQueueClient } from './notifications-queue.client.js';
import { NotificationsProducer } from './notifications.producer.js';
import { NotificationsProcessor } from './notifications.processor.js';
import { WeeklySweepScheduler } from './weekly-sweep.scheduler.js';
import { OrderNotificationsListener } from './order-notifications.listener.js';

const isTestRuntime =
  process.env.NODE_ENV === 'test' || process.env.VITEST === 'true';

@Module({
  imports: isTestRuntime
    ? []
    : [ScheduleModule.forRoot(), NotificationsModule],
  providers: isTestRuntime
    ? []
    : [
        NotificationsQueueClient,
        NotificationsProducer,
        NotificationsProcessor,
        WeeklySweepScheduler,
        OrderNotificationsListener,
      ],
  exports: isTestRuntime ? [] : [NotificationsProducer],
})
export class QueueModule {}
