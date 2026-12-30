import { Injectable, type ExecutionContext } from '@nestjs/common';
import {
  ThrottlerGuard,
  type ThrottlerLimitDetail,
} from '@nestjs/throttler';

@Injectable()
export class RequestThrottlerGuard extends ThrottlerGuard {
  protected async throwThrottlingException(
    context: ExecutionContext,
    detail: ThrottlerLimitDetail,
  ): Promise<void> {
    const { res } = this.getRequestResponse(context);
    const retryAfterMilliseconds = detail.isBlocked
      ? detail.timeToBlockExpire
      : detail.timeToExpire;
    this.setResponseHeader(
      res,
      'Retry-After',
      Math.max(1, Math.ceil(retryAfterMilliseconds / 1000)),
    );
    await super.throwThrottlingException(context, detail);
  }
}
