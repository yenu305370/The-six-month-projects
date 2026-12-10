import { Injectable } from '@nestjs/common';

@Injectable()
export class SlowService {
  wait(delayMs = Number(process.env.SLOW_DELAY_MS ?? 6000)): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, delayMs));
  }
}
