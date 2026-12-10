import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

type RequestWithId = Request & { requestId?: string };

export class RequestIdMiddleware {
  use(request: Request, response: Response, next: NextFunction): void {
    const suppliedId = request.headers['x-request-id'];
    const requestId =
      typeof suppliedId === 'string' && suppliedId.trim() !== ''
        ? suppliedId.trim()
        : randomUUID();

    (request as RequestWithId).requestId = requestId;
    request.headers['x-request-id'] = requestId;
    response.setHeader('x-request-id', requestId);
    next();
  }
}
