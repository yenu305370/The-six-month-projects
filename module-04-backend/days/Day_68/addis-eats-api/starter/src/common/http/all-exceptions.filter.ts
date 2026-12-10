import {
  Catch,
  HttpException,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';
import { DishNotFoundError, RestaurantNotFoundError } from '../../dishes/index.js';
import { RestaurantClosedError } from '../../restaurants/restaurant.errors.js';
import {
  DishRestaurantMismatchError,
  InvalidOrderTransitionError,
  OrderNotFoundError,
  OrderTotalTooLargeError,
} from '../../orders/order.errors.js';

type ErrorBody = {
  statusCode: number;
  message: string;
  path: string;
  timestamp: string;
  requestId: string;
};

type Translation = Pick<ErrorBody, 'statusCode' | 'message'>;
type RequestWithId = Request & { requestId?: string };

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<RequestWithId>();
    const response = context.getResponse<Response>();
    const translation = this.translate(exception);
    const requestId =
      request.requestId ??
      (typeof request.headers['x-request-id'] === 'string'
        ? request.headers['x-request-id']
        : randomUUID());

    response.setHeader('x-request-id', requestId);
    response.status(translation.statusCode).json({
      ...translation,
      path: request.originalUrl || request.url,
      timestamp: new Date().toISOString(),
      requestId,
    } satisfies ErrorBody);
  }

  private translate(exception: unknown): Translation {
    if (
      typeof exception === 'object' &&
      exception !== null &&
      'status' in exception &&
      exception.status === 413
    ) {
      return {
        statusCode: 413,
        message: 'Request body exceeds the 16kb limit.',
      };
    }
    if (exception instanceof OrderNotFoundError) {
      return { statusCode: 404, message: exception.message };
    }
    if (exception instanceof DishNotFoundError) {
      return { statusCode: 404, message: exception.message };
    }
    if (exception instanceof RestaurantNotFoundError) {
      return { statusCode: 404, message: exception.message };
    }
    if (exception instanceof RestaurantClosedError) {
      return { statusCode: 409, message: exception.message };
    }
    if (exception instanceof InvalidOrderTransitionError) {
      return { statusCode: 409, message: exception.message };
    }
    if (exception instanceof DishRestaurantMismatchError) {
      return { statusCode: 400, message: exception.message };
    }
    if (exception instanceof OrderTotalTooLargeError) {
      return { statusCode: 400, message: exception.message };
    }
    if (exception instanceof HttpException) {
      const statusCode = exception.getStatus();
      if (statusCode >= 500) {
        if (statusCode === 502 || statusCode === 503) {
          const body: unknown = exception.getResponse();
          const message =
            typeof body === 'string'
              ? body
              : typeof body === 'object' && body !== null && 'message' in body
                ? this.formatMessage(body.message)
                : exception.message;
          return { statusCode, message };
        }
        return {
          statusCode: 500,
          message: 'An unexpected error occurred. Please try again later.',
        };
      }

      const body: unknown = exception.getResponse();
      const message =
        typeof body === 'string'
          ? body
          : typeof body === 'object' && body !== null && 'message' in body
            ? this.formatMessage(body.message)
            : exception.message;
      return { statusCode, message };
    }

    return {
      statusCode: 500,
      message: 'An unexpected error occurred. Please try again later.',
    };
  }

  private formatMessage(message: unknown): string {
    if (typeof message === 'string') {
      return message;
    }
    if (Array.isArray(message)) {
      return message.map(String).join('; ');
    }
    return 'The request could not be completed.';
  }
}
