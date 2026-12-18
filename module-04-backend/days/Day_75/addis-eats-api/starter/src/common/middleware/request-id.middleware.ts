import { randomUUID } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';

type RequestWithId = Request & { requestId?: string };

const SAFE_REQUEST_ID = /^[A-Za-z0-9][A-Za-z0-9._:-]{0,63}$/;
const TOKEN_LIKE_REQUEST_ID = /^[\w-]+\.[\w-]+\.[\w-]+$/;

function isSafeRequestId(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    SAFE_REQUEST_ID.test(value) &&
    !TOKEN_LIKE_REQUEST_ID.test(value) &&
    !/^\d{7,15}$/.test(value)
  );
}

export function requestIdFromHeader(request: Request): string {
  const suppliedId = request.headers['x-request-id'];
  if (isSafeRequestId(suppliedId)) {
    return suppliedId;
  }
  if (isSafeRequestId(request.id)) {
    return request.id;
  }
  return randomUUID();
}

export class RequestIdMiddleware {
  use(request: Request, response: Response, next: NextFunction): void {
    const requestId = requestIdFromHeader(request);

    (request as RequestWithId).requestId = requestId;
    request.headers['x-request-id'] = requestId;
    response.setHeader('x-request-id', requestId);
    next();
  }
}
