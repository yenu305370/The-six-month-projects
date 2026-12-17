import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { monitorEventLoopDelay } from 'node:perf_hooks';
import { PinoLogger } from 'nestjs-pino';

const SAMPLE_INTERVAL_MS = 10_000;

@Injectable()
export class EventLoopLagService implements OnModuleInit, OnModuleDestroy {
  private readonly histogram = monitorEventLoopDelay({
    resolution: 20,
  });
  private interval?: NodeJS.Timeout;

  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(EventLoopLagService.name);
  }

  onModuleInit(): void {
    this.histogram.enable();
    this.interval = setInterval(() => {
      this.logger.info(this.snapshot(), 'Event-loop lag sample');
      this.histogram.reset();
    }, SAMPLE_INTERVAL_MS);
    this.interval.unref();
  }

  onModuleDestroy(): void {
    if (this.interval) {
      clearInterval(this.interval);
    }
    this.histogram.disable();
  }

  snapshot(): { meanMs: number; p99Ms: number; maxMs: number } {
    return {
      meanMs: this.toMilliseconds(this.histogram.mean),
      p99Ms: this.toMilliseconds(this.histogram.percentile(99)),
      maxMs: this.toMilliseconds(this.histogram.max),
    };
  }

  private toMilliseconds(nanoseconds: number): number {
    return Number.isFinite(nanoseconds)
      ? Number((nanoseconds / 1_000_000).toFixed(2))
      : 0;
  }
}
