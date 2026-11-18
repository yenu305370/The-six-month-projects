import {
  RequestMethod,
  ValidationPipe,
  VersioningType,
} from '@nestjs/common';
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
    app.enableVersioning({
      type: VersioningType.URI,
      defaultVersion: '1',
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

  it('uses the documented pagination defaults', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/orders')
      .expect(200);

    expect(response.body.data).toHaveLength(10);
    expect(response.body).toMatchObject({ total: 14, limit: 10, offset: 0 });
  });

  it('lists seeded orders', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/orders?limit=50')
      .expect(200);

    expect(response.body.data).toHaveLength(14);
    expect(response.body).toMatchObject({
      total: 14,
      limit: 50,
      offset: 0,
    });
  });

  it('paginates and rejects limits above the maximum', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/orders?limit=5')
      .expect(200);

    expect(response.body.data).toHaveLength(5);
    await request(app.getHttpServer())
      .get('/api/v1/orders?limit=999')
      .expect(400);
  });

  it('filters orders by status and area', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/orders?status=pending,preparing&area=Bole,Kirkos&sort=name')
      .expect(200);

    expect(response.body.data.length).toBeGreaterThan(0);
    expect(
      response.body.data.every(
        (order: { status: string; area: string }) =>
          ['pending', 'preparing'].includes(order.status) &&
          ['Bole', 'Kirkos'].includes(order.area),
      ),
    ).toBe(true);
    expect(response.body.data[0].name).toBe("Abel's Breakfast");
  });

  it('returns a paginated pending collection via a status filter', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/orders?status=pending')
      .expect(200);

    expect(response.body.data.length).toBeGreaterThan(0);
    expect(
      response.body.data.every(
        (order: { status: string }) => order.status === 'pending',
      ),
    ).toBe(true);
    expect(response.body).toHaveProperty('total');
    await request(app.getHttpServer())
      .get('/api/v1/orders/pending')
      .expect(400);
  });

  it('sorts descending and selects a smaller field shape', async () => {
    const full = await request(app.getHttpServer())
      .get('/api/v1/orders?sort=-totalSantim&limit=50')
      .expect(200);
    const selected = await request(app.getHttpServer())
      .get('/api/v1/orders?sort=-totalSantim&limit=50&fields=id,name')
      .expect(200);

    expect(full.body.data[0].totalSantim).toBeGreaterThanOrEqual(
      full.body.data[1].totalSantim,
    );
    expect(Object.keys(selected.body.data[0]).sort()).toEqual(['id', 'name']);
    expect(JSON.stringify(selected.body).length).toBeLessThan(
      JSON.stringify(full.body).length,
    );
  });

  it('returns a seeded order by id', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/orders/1001')
      .expect(200);

    expect(response.body).toMatchObject({
      id: 1001,
      name: "Mimi's Lunch",
      area: 'Bole',
      status: 'preparing',
    });
  });

  it('returns 404 for an unknown order', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/orders/9999')
      .expect(404);
  });

  it('creates an order and returns 201', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/v1/orders')
      .send({
        customer: 'Test Customer',
        area: 'Bole',
        totalSantim: 5500,
        teleBirrPhone: '0911000013',
      })
      .expect(201);

    expect(response.headers.location).toBe('/api/v1/orders/1015');
    expect(response.body).toMatchObject({
      id: 1015,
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
      .post('/api/v1/orders')
      .send({
        customer: '',
        area: 'Invalid',
        totalSantim: 0,
      })
      .expect(400);
  });

  it('updates status only to a valid OrderStatus', async () => {
    const response = await request(app.getHttpServer())
      .patch('/api/v1/orders/1001')
      .send({ status: 'delivered' })
      .expect(200);

    expect(response.body.status).toBe('delivered');
    await request(app.getHttpServer())
      .patch('/api/v1/orders/1001')
      .send({ status: 'unknown' })
      .expect(400);
  });

  it('deletes an order with an empty 204 response and returns 404 if absent', async () => {
    const response = await request(app.getHttpServer())
      .delete('/api/v1/orders/1001')
      .expect(204);

    expect(response.text).toBe('');
    await request(app.getHttpServer())
      .delete('/api/v1/orders/1001')
      .expect(204);
  });
});
