import { Test, type TestingModule } from '@nestjs/testing';
import type { INestApplication } from '@nestjs/common';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';
import { apiRequest } from './api-request.js';

describe('Gemini AI API', () => {
  let app: INestApplication;

  beforeAll(async () => {
    delete process.env.GEMINI_API_KEY;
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

  it('rejects empty chat messages', async () => {
    await apiRequest(app)
      .post('/api/v1/ai/chat')
      .send({ message: '' })
      .expect(400);
  });

  it('reports when Gemini is not configured', async () => {
    const response = await apiRequest(app)
      .post('/api/v1/ai/chat')
      .send({ message: 'Recommend an Ethiopian dish.' })
      .expect(503);

    expect(response.body).toMatchObject({
      message: 'Gemini AI is not configured on this server.',
    });
  });
});
