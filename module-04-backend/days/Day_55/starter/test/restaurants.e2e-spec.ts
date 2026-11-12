import { RequestMethod } from '@nestjs/common';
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
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('lists seeded restaurants', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/restaurants')
      .expect(200);

    expect(response.body).toEqual([
      { id: 1, name: 'Bole Bistro' },
      { id: 2, name: 'Kirkos Kitchen' },
      { id: 3, name: 'Yeka Table' },
      { id: 4, name: 'Arada Cafe' },
    ]);
  });

  it('returns a restaurant by id', async () => {
    const response = await request(app.getHttpServer())
      .get('/api/restaurants/2')
      .expect(200);

    expect(response.body).toEqual({ id: 2, name: 'Kirkos Kitchen' });
  });

  it('returns 404 for an unknown restaurant', async () => {
    await request(app.getHttpServer())
      .get('/api/restaurants/999')
      .expect(404);
  });
});
