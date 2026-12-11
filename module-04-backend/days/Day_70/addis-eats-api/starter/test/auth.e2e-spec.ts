import { randomBytes, randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test, type TestingModule } from '@nestjs/testing';
import { PinoLogger } from 'nestjs-pino';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { USER_REPOSITORY, type UserRepository } from '../src/users/user.repository.js';
import { AppModule } from '../src/app.module.js';
import { configureApp } from '../src/configure-app.js';
import { rawApiRequest } from './api-request.js';

describe('Authentication API', () => {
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

  it('registers customers without returning credential hashes and rejects duplicates', async () => {
    const email = `${randomUUID()}@example.test`;
    const password = randomBytes(32).toString('base64url');
    const response = await rawApiRequest(app)
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(201);

    expect(response.body).toMatchObject({
      email,
      roles: ['customer'],
    });
    expect(response.body).not.toHaveProperty('passwordHash');
    expect(response.body).not.toHaveProperty('refreshTokenHash');

    await rawApiRequest(app)
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(409);
  });

  it('uses the same login message for an unknown email and a wrong password', async () => {
    const email = `${randomUUID()}@example.test`;
    const password = randomBytes(32).toString('base64url');
    await rawApiRequest(app)
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(201);

    const unknownUser = await rawApiRequest(app)
      .post('/api/v1/auth/login')
      .send({ email: `${randomUUID()}@example.test`, password })
      .expect(401);
    const wrongPassword = await rawApiRequest(app)
      .post('/api/v1/auth/login')
      .send({ email, password: randomBytes(32).toString('base64url') })
      .expect(401);

    expect(unknownUser.body.message).toBe(wrongPassword.body.message);
  });

  it('issues bearer tokens and returns only the authenticated user from /me', async () => {
    const email = `${randomUUID()}@example.test`;
    const password = randomBytes(32).toString('base64url');
    await rawApiRequest(app)
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(201);

    const login = await rawApiRequest(app)
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);
    expect(login.body.accessToken).toEqual(expect.any(String));
    expect(login.body.refreshToken).toEqual(expect.any(String));
    expect(login.body.user).toMatchObject({ email, roles: ['customer'] });
    expect(login.body.user).not.toHaveProperty('passwordHash');
    expect(login.body.user).not.toHaveProperty('refreshTokenHash');

    const me = await rawApiRequest(app)
      .get('/api/v1/auth/me')
      .set('authorization', `Bearer ${String(login.body.accessToken)}`)
      .expect(200);
    expect(me.body).toMatchObject({
      id: login.body.user.id,
      email,
      roles: ['customer'],
    });
    expect(me.body).not.toHaveProperty('passwordHash');
    expect(me.body).not.toHaveProperty('refreshTokenHash');
  });

  it('rotates refresh tokens and rejects a replay of the previous token', async () => {
    const email = `${randomUUID()}@example.test`;
    const password = randomBytes(32).toString('base64url');
    await rawApiRequest(app)
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(201);
    const first = await rawApiRequest(app)
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);

    const rotated = await rawApiRequest(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: first.body.refreshToken })
      .expect(200);
    expect(rotated.body.accessToken).not.toBe(first.body.accessToken);
    expect(rotated.body.refreshToken).not.toBe(first.body.refreshToken);

    await rawApiRequest(app)
      .post('/api/v1/auth/refresh')
      .send({ refreshToken: first.body.refreshToken })
      .expect(401);
  });

  it('rejects a JWT whose payload has been tampered with', async () => {
    const email = `${randomUUID()}@example.test`;
    const password = randomBytes(32).toString('base64url');
    await rawApiRequest(app)
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(201);
    const login = await rawApiRequest(app)
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);

    const [header, payload, signature] = String(login.body.accessToken).split(
      '.',
    );
    const claims = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8'),
    ) as Record<string, unknown>;
    claims.roles = ['staff'];
    const tamperedPayload = Buffer.from(
      JSON.stringify(claims),
    ).toString('base64url');
    const tamperedToken = `${header}.${tamperedPayload}.${signature}`;

    await rawApiRequest(app)
      .get('/api/v1/orders')
      .set('authorization', `Bearer ${tamperedToken}`)
      .expect(401);
  });

  it('never exposes stored hashes in auth responses or structured logs', async () => {
    const email = `${randomUUID()}@example.test`;
    const password = randomBytes(32).toString('base64url');
    const logger = vi
      .spyOn(PinoLogger.prototype, 'info')
      .mockImplementation(() => {});

    const registration = await rawApiRequest(app)
      .post('/api/v1/auth/register')
      .send({ email, password })
      .expect(201);
    const repository = app.get<UserRepository>(USER_REPOSITORY);
    const stored = await repository.findByEmail(email);
    expect(stored).toBeDefined();

    const login = await rawApiRequest(app)
      .post('/api/v1/auth/login')
      .send({ email, password })
      .expect(200);
    const responses = JSON.stringify([registration.body, login.body]);
    const logLines = JSON.stringify(logger.mock.calls);

    expect(responses).not.toContain(stored?.passwordHash);
    expect(responses).not.toContain(stored?.refreshTokenHash);
    expect(logLines).not.toContain(stored?.passwordHash);
    expect(logLines).not.toContain(stored?.refreshTokenHash);
    logger.mockRestore();
  });
});
