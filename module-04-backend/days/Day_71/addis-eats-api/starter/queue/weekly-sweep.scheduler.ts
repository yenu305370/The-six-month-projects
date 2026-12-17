import { Injectable } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PinoLogger } from 'nestjs-pino';
import { ORPHAN_SWEEP_TIME_ZONE } from './queue.constants.js';
import { NotificationsProducer } from './notifications.producer.js';

@Injectable()
export class WeeklySweepScheduler {
  constructor(
    private readonly producer: NotificationsProducer,
    private readonly logger: PinoLogger,
  ) {
    this.logger.setContext(WeeklySweepScheduler.name);
  }

  @Cron('0 2 * * 0', { timeZone: ORPHAN_SWEEP_TIME_ZONE })
  async enqueueWeeklySweep(): Promise<void> {
    try {
      await this.producer.enqueueOrphanSweep();
    } catch (error) {
      this.logger.error({ error }, 'Weekly orphan sweep could not be enqueued');
      throw error;
    }
  }
}
