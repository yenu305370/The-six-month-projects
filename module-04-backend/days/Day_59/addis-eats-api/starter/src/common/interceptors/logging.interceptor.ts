import {
  Injectable,
  Logger,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { catchError, finalize, throwError, type Observable } from 'rxjs';

type RequestWithId = Request & { requestId?: string };

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(LoggingInterceptor.name);

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    const request = context.switchToHttp().getRequest<RequestWithId>();
    const startedAt = Date.now();
    let outcome: 'success' | 'failure' = 'success';

    return next.handle().pipe(
      catchError((error: unknown) => {
        outcome = 'failure';
        return throwError(() => error);
      }),
      finalize(() => {
        this.logger.log(
          JSON.stringify({
            method: request.method,
            path: request.originalUrl || request.url,
            handler: context.getHandler().name,
            outcome,
            durationMs: Date.now() - startedAt,
            requestId: request.requestId,
          }),
        );
      }),
    );
  }
}
