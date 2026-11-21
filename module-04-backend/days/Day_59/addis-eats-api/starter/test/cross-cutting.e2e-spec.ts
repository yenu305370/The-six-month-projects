import { Logger, type INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { apiRequest, rawApiRequest } from './api-request.js';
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

    const generated = await apiRequest(app).get('/api/v1/restaurants').expect(200);
    expect(generated.headers['x-request-id']).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,
    );
  });

  it('distinguishes a missing API key from an invalid one', async () => {
    const missing = await rawApiRequest(app).get('/api/v1/restaurants').expect(401);
    const invalid = await rawApiRequest(app)
      .get('/api/v1/restaurants')
      .set('x-api-key', 'wrong')
      .expect(403);
    expect(missing.headers['x-request-id']).toBeTruthy();
    expect(invalid.headers['x-request-id']).toBeTruthy();
  });

  it('allows only the staff API key to update order status', async () => {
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
    const log = vi.spyOn(Logger.prototype, 'log').mockImplementation(() => {});
    await apiRequest(app).get('/api/v1/restaurants').expect(200);
    await apiRequest(app).get('/api/v1/orders/9999').expect(404);

    const entries = log.mock.calls
      .map(([message]) => (typeof message === 'string' ? JSON.parse(message) : null))
      .filter(
        (entry): entry is Record<string, unknown> =>
          entry !== null && 'requestId' in entry,
      );
    expect(entries).toHaveLength(2);
    expect(entries[0]).toMatchObject({
      method: 'GET',
      path: '/api/v1/restaurants',
      handler: 'all',
      outcome: 'success',
    });
    expect(entries[1]).toMatchObject({
      method: 'GET',
      path: '/api/v1/orders/9999',
      handler: 'find',
      outcome: 'failure',
    });
    expect(entries.every((entry) => typeof entry.durationMs === 'number')).toBe(true);
    log.mockRestore();
  });

  it('returns 408 when the service takes longer than five seconds', async () => {
    await apiRequest(app).get('/api/v1/slow').expect(408);
  }, 10000);
});
