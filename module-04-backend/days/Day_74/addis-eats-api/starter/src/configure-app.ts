import {
  RequestMethod,
  BadRequestException,
  ValidationPipe,
  VersioningType,
  type INestApplication,
} from '@nestjs/common';
import helmet from 'helmet';
import { resolve } from 'node:path';
import {
  json,
  static as serveStatic,
  urlencoded,
  type NextFunction,
  type Request,
  type Response,
} from 'express';
import { Logger } from 'nestjs-pino';
import { AllExceptionsFilter } from './common/http/all-exceptions.filter.js';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware.js';
import type { ValidationError } from 'class-validator';
import { setupSwagger } from '../swagger.setup.js';

const BODY_SIZE_LIMIT = '16kb';
const DEFAULT_CORS_ORIGINS = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:5173',
];
type RequestWithId = Request & { requestId?: string };

export function readCorsOrigins(): string[] {
  const configuredOrigins = process.env.CORS_ALLOWED_ORIGINS;
  const origins = (configuredOrigins ?? DEFAULT_CORS_ORIGINS.join(','))
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (origins.length === 0) {
    throw new Error('CORS_ALLOWED_ORIGINS must contain at least one origin.');
  }

  for (const origin of origins) {
    let parsedOrigin: URL;
    try {
      parsedOrigin = new URL(origin);
    } catch {
      throw new Error(
        `CORS_ALLOWED_ORIGINS contains an invalid origin: ${origin}`,
      );
    }

    if (
      origin === '*' ||
      !['http:', 'https:'].includes(parsedOrigin.protocol) ||
      parsedOrigin.origin !== origin
    ) {
      throw new Error(
        `CORS_ALLOWED_ORIGINS must contain only explicit HTTP(S) origins: ${origin}`,
      );
    }
  }

  return origins;
}

function flattenValidationErrors(
  errors: ValidationError[],
  parentPath = '',
): string[] {
  return errors.flatMap((error) => {
    const path = parentPath
      ? `${parentPath}.${error.property}`
      : error.property;
    const ownMessages = Object.values(error.constraints ?? {}).map(
      (message) => `${path}: ${message}`,
    );
    return [
      ...ownMessages,
      ...flattenValidationErrors(error.children ?? [], path),
    ];
  });
}

function bodyParserErrorStatus(error: unknown): number | undefined {
  if (typeof error !== 'object' || error === null) {
    return undefined;
  }

  if ('type' in error && error.type === 'entity.too.large') {
    return 413;
  }

  if (
    'status' in error &&
    typeof error.status === 'number' &&
    error.status >= 400 &&
    error.status < 500
  ) {
    return error.status === 413 ? 413 : 400;
  }

  return undefined;
}

export function configureApp(app: INestApplication): void {
  app.useLogger(app.get(Logger));
  app.use(helmet());
  app.use(serveStatic(resolve(process.cwd(), 'public')));
  const requestIdMiddleware = new RequestIdMiddleware();
  app.use(requestIdMiddleware.use.bind(requestIdMiddleware));
  app.enableCors({
    origin: readCorsOrigins(),
    credentials: true,
    methods: ['GET', 'HEAD', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Authorization', 'Content-Type', 'X-Request-Id'],
    exposedHeaders: ['Retry-After', 'X-Request-Id'],
    maxAge: 600,
  });
  app.use(json({ limit: BODY_SIZE_LIMIT }));
  app.use(urlencoded({ extended: true, limit: BODY_SIZE_LIMIT }));
  app.use(
    (
      error: unknown,
      request: RequestWithId,
      response: Response,
      next: NextFunction,
    ) => {
      const statusCode = bodyParserErrorStatus(error);
      if (statusCode === undefined) {
        next(error);
        return;
      }

      const requestId = request.requestId ?? 'unknown';
      response.setHeader('x-request-id', requestId);
      response.status(statusCode).json({
        statusCode,
        message:
          statusCode === 413
            ? 'Request body exceeds the 16kb limit.'
            : 'The request body is invalid.',
        path: request.originalUrl || request.url,
        timestamp: new Date().toISOString(),
        requestId,
      });
    },
  );
  app.setGlobalPrefix('api', {
    exclude: [
      { path: '/', method: RequestMethod.GET },
      { path: 'health', method: RequestMethod.GET },
    ],
  });
  app.enableVersioning({
    type: VersioningType.URI,
    defaultVersion: '1',
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors) =>
        new BadRequestException(flattenValidationErrors(errors)),
    }),
  );
  app.useGlobalFilters(new AllExceptionsFilter());
  setupSwagger(app);
}
