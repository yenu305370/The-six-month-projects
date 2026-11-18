import { Controller, Get } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';

@Controller('_test')
class TypeErrorController {
  @Get('type-error')
  fail(): never {
    throw new TypeError('internal implementation detail');
  }
}

describe('Error responses', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
      controllers: [TypeErrorController],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('uses the same five-field shape for client and server errors', async () => {
    for (const response of [
      await request(app.getHttpServer()).get('/api/v1/orders/9999').expect(404),
      await request(app.getHttpServer())
        .get('/api/v1/orders?limit=invalid')
        .expect(400),
    ]) {
      expect(Object.keys(response.body).sort()).toEqual(
        ['message', 'path', 'requestId', 'statusCode', 'timestamp'].sort(),
      );
      expect(response.body.path).toBeTruthy();
      expect(Number.isNaN(Date.parse(response.body.timestamp))).toBe(false);
      expect(response.headers['x-request-id']).toBe(response.body.requestId);
    }
  });

  it('identifies nested order-line fields in validation errors', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/orders')
      .send({
        customer: 'Mimi',
        area: 'Bole',
        restaurantId: 1,
        lines: [{ quantity: 1 }],
        paymentMethod: 'cash',
      })
      .expect(400);

    expect(response.body.message).toContain('lines.0.dishId');
  });

  it('returns a generic 500 without leaking an unexpected error', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/_test/type-error')
      .expect(500);

    expect(response.body).toMatchObject({
      statusCode: 500,
      message: 'An unexpected error occurred. Please try again later.',
    });
    expect(Object.keys(response.body).sort()).toEqual(
      ['message', 'path', 'requestId', 'statusCode', 'timestamp'].sort(),
    );
    expect(JSON.stringify(response.body)).not.toContain('TypeError');
    expect(JSON.stringify(response.body)).not.toContain('internal implementation detail');
    expect(JSON.stringify(response.body)).not.toContain('stack');
  });
});
