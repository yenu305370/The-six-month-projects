import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';

describe('Orders API', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api', {
      exclude: [{ path: '/', method: RequestMethod.GET }],
    });
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lists seeded orders', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/orders')
      .expect(200);

    expect(response.body).toHaveLength(12);
  });

  it('returns a seeded order by id', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/orders/1001')
      .expect(200);

    expect(response.body).toMatchObject({
      id: 1001,
      name: "Mimi's Lunch",
      area: 'Bole',
      status: 'preparing',
    });
  });

  it('returns 404 for an unknown order', async () => {
    await request(app.getHttpServer()).get('/api/orders/9999').expect(404);
  });

  it('creates an order and returns 201', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/orders')
      .send({
        customer: 'Test Customer',
        area: 'Bole',
        totalSantim: 5500,
        teleBirrPhone: '0911000013',
      })
      .expect(201);

    expect(response.body).toMatchObject({
      id: 1013,
      name: 'Test Customer',
      phone: '0911000013',
      area: 'Bole',
      totalSantim: 5500,
      status: 'pending',
      dish: { name: 'Custom order', price: 55 },
    });
  });

  it('rejects invalid order fields', async () => {
    await request(app.getHttpServer())
      .post('/api/orders')
      .send({
        customer: '',
        area: 'Invalid',
        totalSantim: 0,
      })
      .expect(400);
  });
});
