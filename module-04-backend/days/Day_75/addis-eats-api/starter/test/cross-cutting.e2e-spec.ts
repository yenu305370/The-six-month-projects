import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import {
  apiRequest,
  rawApiRequest,
  TEST_ACCESS_TOKENS,
} from './api-request.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';

describe('Cross-cutting concerns', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('sets or honors a request ID on success and errors', async () => {
    const honored = await apiRequest(app)
      .get('/api/v1/restaurants')
      .set('x-request-id', 'd59-test-id')
      .expect(200);
    expect(honored.headers['x-request-id']).toBe('d59-test-id');

    const generated = await apiRequest(app)
      .get('/api/v1/restaurants')
      .expect(200);
    expect(generated.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );

    const unsafe = await apiRequest(app)
      .get('/api/v1/restaurants')
      .set('x-request-id', 'private@example.test')
      .expect(200);
    expect(unsafe.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it('allows public restaurant reads and requires a bearer token for orders', async () => {
    const publicResponse = await rawApiRequest(app)
      .get('/api/v1/restaurants')
      .expect(200);
    const missingToken = await rawApiRequest(app)
      .get('/api/v1/orders')
      .expect(401);
    const invalidToken = await rawApiRequest(app)
      .get('/api/v1/orders')
      .set('authorization', 'Bearer invalid-token')
      .expect(401);

    expect(publicResponse.body.data).toBeDefined();
    expect(missingToken.headers['x-request-id']).toBeTruthy();
    expect(invalidToken.headers['x-request-id']).toBeTruthy();
  });

  it('allows only staff to update order status', async () => {
    await apiRequest(app)
      .patch('/api/v1/orders/1001')
      .send({ status: 'out-for-delivery' })
      .expect(403);

    await apiRequest(app, 'staff')
      .patch('/api/v1/orders/1001')
      .send({ status: 'out-for-delivery' })
      .expect(200);
  });

  it('normalizes valid areas and rejects unknown areas', async () => {
    const lower = await apiRequest(app)
      .get('/api/v1/orders/by-area?area=bole')
      .expect(200);
    const upper = await apiRequest(app)
      .get('/api/v1/orders/by-area?area=BOLE')
      .expect(200);
    expect(lower.body.data).toEqual(upper.body.data);

    await apiRequest(app).get('/api/v1/orders/by-area?area=adama').expect(400);
  });

  it('logs one structured line with duration for a successful and failed handler', async () => {
    const log = vi
      .spyOn(PinoLogger.prototype, 'info')
      .mockImplementation(() => {});
    await apiRequest(app).get('/api/v1/restaurants').expect(200);
    await apiRequest(app).get('/api/v1/restaurants/9999').expect(404);

    const entries = log.mock.calls
      .map(([entry, message]) =>
        typeof entry === 'object' &&
        entry !== null &&
        message === 'HTTP request completed'
          ? (entry as Record<string, unknown>)
          : null,
      )
      .filter((entry): entry is Record<string, unknown> => entry !== null);
    expect(entries).toHaveLength(2);
    expect(entries[0]).toMatchObject({
      method: 'GET',
      path: '/api/v1/restaurants',
      handler: 'all',
      outcome: 'success',
    });
    expect(entries[1]).toMatchObject({
      method: 'GET',
      path: '/api/v1/restaurants/:id',
      handler: 'find',
      outcome: 'failure',
    });
    expect(entries.every((entry) => typeof entry.durationMs === 'number')).toBe(
      true,
    );
    log.mockRestore();
  });

  it('logs an order using safe metadata when the request contains sensitive fields', async () => {
    const log = vi
      .spyOn(PinoLogger.prototype, 'info')
      .mockImplementation(() => {});
    const response = await apiRequest(app)
      .post('/api/v1/orders')
      .set('authorization', `Bearer ${TEST_ACCESS_TOKENS.customer}`)
      .set('x-request-id', 'day60-order-request')
      .send({
        customer: 'Mimi',
        area: 'Bole',
        restaurantId: 1,
        lines: [{ dishId: 1, quantity: 1 }],
        paymentMethod: 'telebirr',
        teleBirrPhone: '+251911234567',
      })
      .expect(201);

    const serviceLog = log.mock.calls.find(
      ([, message]) => message === 'Order created',
    );
    const requestLog = log.mock.calls.find(
      ([, message]) => message === 'HTTP request completed',
    );
    expect(serviceLog?.[0]).toMatchObject({
      orderId: response.body.id,
      restaurantId: 1,
    });
    expect(requestLog?.[0]).toMatchObject({
      outcome: 'success',
    });
    expect(JSON.stringify(serviceLog?.[0])).not.toContain(
      TEST_ACCESS_TOKENS.customer,
    );
    expect(JSON.stringify(serviceLog?.[0])).not.toContain('+251911234567');
    expect(response.headers['x-request-id']).toBe('day60-order-request');
    log.mockRestore();
  });

  it('returns 408 when the service takes longer than five seconds', async () => {
    await apiRequest(app).get('/api/v1/slow').expect(408);
  }, 10000);
});
