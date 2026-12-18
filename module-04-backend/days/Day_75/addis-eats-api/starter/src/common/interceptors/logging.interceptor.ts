import {
  Injectable,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import type { Request } from 'express';
import { PinoLogger } from 'nestjs-pino';
import { catchError, finalize, throwError, type Observable } from 'rxjs';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  constructor(private readonly logger: PinoLogger) {
    this.logger.setContext(LoggingInterceptor.name);
  }

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (context.getType() !== 'http') {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest<Request>();
    const startedAt = Date.now();
    let outcome: 'success' | 'failure' = 'success';

    return next.handle().pipe(
      catchError((error: unknown) => {
        outcome = 'failure';
        return throwError(() => error);
      }),
      finalize(() => {
        this.logger.info(
          {
            method: request.method,
            path: request.route?.path ?? request.path,
            requestId: request.headers['x-request-id'],
            handler: context.getHandler().name,
            outcome,
            durationMs: Date.now() - startedAt,
          },
          'HTTP request completed',
        );
      }),
    );
  }
}
