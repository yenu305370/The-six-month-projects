import { RequestMethod, VersioningType } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';

describe('Restaurants API', () => {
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
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lists seeded restaurants', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/restaurants')
      .expect(200);

    expect(response.body.data).toEqual([
      { id: 1, name: 'Bole Bistro' },
      { id: 2, name: 'Kirkos Kitchen' },
      { id: 3, name: 'Yeka Table' },
      { id: 4, name: 'Arada Cafe' },
    ]);
    expect(response.body).toMatchObject({ total: 4, limit: 50, offset: 0 });
  });

  it('requires the versioned URI', async () => {
    await request(app.getHttpServer()).get('/api/restaurants').expect(404);
    await request(app.getHttpServer())
      .get('/api/v1/restaurants')
      .expect(200);
  });

  it('returns a restaurant by id', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/restaurants/2')
      .expect(200);

    expect(response.body).toEqual({ id: 2, name: 'Kirkos Kitchen' });
  });

  it('returns 404 for an unknown restaurant', async () => {
    await request(app.getHttpServer())
      .get('/api/v1/restaurants/999')
      .expect(404);
  });

  it('lists a restaurant orders and validates the parent first', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/v1/restaurants/1/orders')
      .expect(200);

    expect(
      response.body.data.every(
        (order: { area: string }) => order.area === 'Bole',
      ),
    ).toBe(true);
    expect(response.body).toHaveProperty('total');

    await request(app.getHttpServer())
      .get('/api/v1/restaurants/99/orders')
      .expect(404);
  });
});
