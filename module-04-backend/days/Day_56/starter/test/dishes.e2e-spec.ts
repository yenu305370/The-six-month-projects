import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';

describe('Dishes API', () => {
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

  it('shows API information at the localhost root', async () => {
    const response = await request(app.getHttpServer()).get('/').expect(200);

    expect(response.body).toMatchObject({
      name: 'Day 56 Addis Eats API',
      endpoints: expect.arrayContaining([
        'GET /api/dishes',
        'POST /api/dishes',
        'GET /api/orders',
        'GET /api/orders/pending',
        'POST /api/orders',
        'GET /api/restaurants',
        'GET /api/restaurants/:id',
        'GET /api/restaurants/:id/orders',
      ]),
    });
  });

  it('lists all eight seeded dishes', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/dishes')
      .expect(200);

    expect(response.body.data).toHaveLength(8);
    expect(response.body).toMatchObject({ total: 8, limit: 50, offset: 0 });
  });

  it('finds a seeded dish', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/dishes/1')
      .expect(200);

    expect(response.body).toMatchObject({
      id: 1,
      restaurantId: 1,
      name: 'Doro Wat',
      priceSantim: 85000,
    });
  });

  it('returns 404 for a missing dish', async () => {
    await request(app.getHttpServer()).get('/api/dishes/999').expect(404);
  });

  it('filters dishes by restaurant', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/dishes?restaurantId=1')
      .expect(200);

    expect(response.body.data).toHaveLength(2);
    expect(
      response.body.data.every(
        (dish: { restaurantId: number }) => dish.restaurantId === 1,
      ),
    ).toBe(true);
  });

  it('creates a dish for an existing restaurant', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/dishes')
      .send({
        name: 'Fresh Injera',
        priceSantim: 12000,
        restaurantId: 1,
      })
      .expect(201);

    expect(response.body).toMatchObject({
      id: 9,
      name: 'Fresh Injera',
      priceSantim: 12000,
      restaurantId: 1,
    });
  });

  it('rejects a dish for a missing restaurant with 404', async () => {
    await request(app.getHttpServer())
      .post('/api/dishes')
      .send({
        name: 'Invalid Restaurant Dish',
        priceSantim: 10000,
        restaurantId: 999,
      })
      .expect(404);
  });

  it('rejects invalid dish fields', async () => {
    await request(app.getHttpServer())
      .post('/api/dishes')
      .send({
        name: '',
        priceSantim: 0,
        restaurantId: 1,
      })
      .expect(400);
  });
});
