import {
  Injectable,
  RequestTimeoutException,
  type CallHandler,
  type ExecutionContext,
  type NestInterceptor,
} from '@nestjs/common';
import { catchError, throwError, timeout, TimeoutError, type Observable } from 'rxjs';

@Injectable()
export class TimeoutInterceptor implements NestInterceptor {
  intercept(
    _context: ExecutionContext,
    next: CallHandler,
  ): Observable<unknown> {
    return next.handle().pipe(
      timeout({ first: 5000 }),
      catchError((error: unknown) =>
        error instanceof TimeoutError
          ? throwError(
              () => new RequestTimeoutException('Request timed out after 5 seconds'),
            )
          : throwError(() => error),
      ),
    );
  }
}
