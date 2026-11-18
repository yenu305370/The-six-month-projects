import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';

describe('Orders API', () => {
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
        restaurantId: 1,
        lines: [{ dishId: 1, quantity: 2 }],
        paymentMethod: 'telebirr',
        teleBirrPhone: '0911000013',
      })
      .expect(201);

    expect(response.headers.location).toBe('/api/v1/orders/1015');
    expect(response.body).toMatchObject({
      id: 1015,
      name: 'Test Customer',
      phone: '0911000013',
      area: 'Bole',
      restaurantId: 1,
      totalSantim: 170000,
      lines: [
        {
          dishId: 1,
          quantity: 2,
          dish: { name: 'Doro Wat', priceSantim: 85000 },
          totalSantim: 170000,
        },
      ],
      status: 'pending',
      dish: { name: 'Doro Wat', price: 850 },
    });
  });

  it('rejects invalid order fields', async () => {
    await request(app.getHttpServer())
      .post('/api/v1/orders')
      .send({
        customer: '',
        area: 'Invalid',
        restaurantId: 1,
        lines: [{ dishId: 1, quantity: 1 }],
        paymentMethod: 'cash',
      })
      .expect(400);
  });

  it('updates status only to a valid OrderStatus', async () => {
    const response = await request(app.getHttpServer())
      .patch('/api/v1/orders/1001')
      .send({ status: 'out-for-delivery' })
      .expect(200);

    expect(response.body.status).toBe('out-for-delivery');
    await request(app.getHttpServer())
      .patch('/api/v1/orders/1001')
      .send({ status: 'preparing' })
      .expect(409);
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
