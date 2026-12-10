import { randomUUID } from 'node:crypto';
import type { Options } from 'pino-http';
import type { Request, Response } from 'express';

const requestIdFromHeader = (request: Request): string | number => {
  const requestId = request.headers['x-request-id'];
  return typeof requestId === 'string' ? requestId : randomUUID();
};

export const loggerOptions: Options<Request, Response> = {
  level: process.env.LOG_LEVEL ?? 'info',
  autoLogging: false,
  genReqId: requestIdFromHeader,
  customProps: (request) => ({ requestId: request.id }),
  redact: {
    paths: [
      'req.headers.authorization',
      'req.body.password',
      'req.body.passwordHash',
      'req.body.refreshToken',
      'req.body.refreshTokenHash',
      'passwordHash',
      'refreshTokenHash',
      'req.body.phone',
      'req.body.teleBirrPhone',
      'req.body.telebirrPhone',
      'phone',
      'teleBirrPhone',
      'telebirrPhone',
      '*.phone',
      '*.teleBirrPhone',
      '*.telebirrPhone',
    ],
    censor: '[REDACTED]',
  },
  ...(process.env.NODE_ENV === 'development'
    ? {
        transport: {
          target: 'pino-pretty',
          options: { colorize: true, singleLine: true },
        },
      }
    : {}),
};
