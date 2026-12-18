import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { apiRequest } from './api-request.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';

describe('Dishes API', () => {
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

  it('shows API information at the localhost root', async () => {
    const response = await apiRequest(app).get('/').expect(200);

    expect(response.body).toMatchObject({
      name: 'Addis Eats API',
      endpoints: expect.arrayContaining([
        'GET /api/v1/dishes',
        'POST /api/v1/dishes',
        'GET /api/v1/orders',
        'GET /api/v1/orders?status=pending',
        'POST /api/v1/orders',
        'GET /api/v1/restaurants',
        'GET /api/v1/restaurants/:id',
        'GET /api/v1/restaurants/:id/orders',
      ]),
    });
  });

  it('lists all eight seeded dishes', async () => {
    const response = await apiRequest(app).get('/api/v1/dishes').expect(200);

    expect(response.body.data).toHaveLength(8);
    expect(response.body).toMatchObject({ total: 8, limit: 50, offset: 0 });
  });

  it('finds a seeded dish', async () => {
    const response = await apiRequest(app).get('/api/v1/dishes/1').expect(200);

    expect(response.body).toMatchObject({
      id: 1,
      restaurantId: 1,
      name: 'Doro Wat',
      priceSantim: 85000,
    });
  });

  it('returns 404 for a missing dish', async () => {
    await apiRequest(app).get('/api/v1/dishes/999').expect(404);
  });

  it('filters dishes by restaurant', async () => {
    const response = await apiRequest(app)
      .get('/api/v1/dishes?restaurantId=1')
      .expect(200);

    expect(response.body.data).toHaveLength(2);
    expect(
      response.body.data.every(
        (dish: { restaurantId: number }) => dish.restaurantId === 1,
      ),
    ).toBe(true);
  });

  it('accepts comma-separated restaurant filters', async () => {
    const response = await apiRequest(app)
      .get('/api/v1/dishes?restaurantId=1,2')
      .expect(200);

    expect(response.body.data).toHaveLength(4);
    expect(
      response.body.data.every((dish: { restaurantId: number }) =>
        [1, 2].includes(dish.restaurantId),
      ),
    ).toBe(true);
  });

  it('creates a dish for an existing restaurant', async () => {
    const response = await apiRequest(app, 'restaurant')
      .post('/api/v1/dishes')
      .send({
        name: 'Fresh Injera',
        priceSantim: 12000,
        restaurantId: 1,
      })
      .expect(201);

    expect(response.headers.location).toBe('/api/v1/dishes/9');
    expect(response.body).toMatchObject({
      id: 9,
      name: 'Fresh Injera',
      priceSantim: 12000,
      restaurantId: 1,
    });
  });

  it('rejects a dish for a missing restaurant with 404', async () => {
    await apiRequest(app, 'staff')
      .post('/api/v1/dishes')
      .send({
        name: 'Invalid Restaurant Dish',
        priceSantim: 10000,
        restaurantId: 999,
      })
      .expect(404);
  });

  it('rejects invalid dish fields', async () => {
    await apiRequest(app, 'restaurant')
      .post('/api/v1/dishes')
      .send({
        name: '',
        priceSantim: 0,
        restaurantId: 1,
      })
      .expect(400);
  });

  it('denies restaurant dish creation for another restaurant', async () => {
    await apiRequest(app, 'restaurant')
      .post('/api/v1/dishes')
      .send({
        name: 'Foreign Menu Item',
        priceSantim: 12000,
        restaurantId: 2,
      })
      .expect(403);
  });

  it('denies cross-restaurant edits and ownership transfers', async () => {
    await apiRequest(app, 'restaurant')
      .patch('/api/v1/dishes/3')
      .send({ name: 'Tampered Dish' })
      .expect(403);

    await apiRequest(app, 'restaurant')
      .patch('/api/v1/dishes/1')
      .send({ restaurantId: 2 })
      .expect(403);
  });
});
