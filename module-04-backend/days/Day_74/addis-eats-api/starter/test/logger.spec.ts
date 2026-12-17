import { Writable } from 'node:stream';
import pino from 'pino';
import { describe, expect, it } from 'vitest';
import { loggerOptions } from '../logger.config.js';

describe('structured logger redaction', () => {
  it('redacts authorization, password hashes, refresh tokens, and phone fields', () => {
    let output = '';
    const destination = new Writable({
      write(chunk: Buffer, _encoding, callback) {
        output += chunk.toString();
        callback();
      },
    });
    const logger = pino({ redact: loggerOptions.redact }, destination);

    logger.info({
      req: {
        headers: {
          authorization: 'Bearer authorization-secret',
          host: '127.0.0.1:3013',
          origin: 'https://private.example.test',
          'x-forwarded-for': '192.0.2.5',
        },
        query: {
          address: 'private address',
          email: 'query-private@example.test',
          token: 'query-token-secret',
        },
        params: { address: 'route-private-address' },
        url: '/api/v1/orders?token=query-token-secret',
        body: {
          password: 'password-secret',
          passwordHash: 'password-hash-secret',
          email: 'person-private@redaction.test',
          address: 'private-address-987',
          accessToken: 'access-token-secret',
          token: 'token-secret',
          refreshToken: 'refresh-token-secret',
          refreshTokenHash: 'refresh-hash-secret',
          teleBirrPhone: '+251911234567',
        },
      },
      customer: {
        email: 'customer-private@redaction.test',
        address: 'customer-address-secret',
        phone: '+251911234567',
      },
    });

    const entry = JSON.parse(output) as {
      req: {
        headers: Record<string, string>;
        query: string;
        params: string;
        url: string;
        body: Record<string, string>;
      };
      customer: Record<string, string>;
    };
    expect(entry.req.headers.authorization).toBe('[REDACTED]');
    expect(entry.req.headers.host).toBe('[REDACTED]');
    expect(entry.req.headers.origin).toBe('[REDACTED]');
    expect(entry.req.headers['x-forwarded-for']).toBe('[REDACTED]');
    expect(entry.req.query).toBe('[REDACTED]');
    expect(entry.req.params).toBe('[REDACTED]');
    expect(entry.req.url).toBe('[REDACTED]');
    expect(entry.req.body.password).toBe('[REDACTED]');
    expect(entry.req.body.passwordHash).toBe('[REDACTED]');
    expect(entry.req.body.email).toBe('[REDACTED]');
    expect(entry.req.body.address).toBe('[REDACTED]');
    expect(entry.req.body.accessToken).toBe('[REDACTED]');
    expect(entry.req.body.token).toBe('[REDACTED]');
    expect(entry.req.body.refreshToken).toBe('[REDACTED]');
    expect(entry.req.body.refreshTokenHash).toBe('[REDACTED]');
    expect(entry.req.body.teleBirrPhone).toBe('[REDACTED]');
    expect(entry.customer.phone).toBe('[REDACTED]');
    expect(entry.customer.email).toBe('[REDACTED]');
    expect(entry.customer.address).toBe('[REDACTED]');
    expect(output).not.toContain('authorization-secret');
    expect(output).not.toContain('127.0.0.1');
    expect(output).not.toContain('192.0.2.5');
    expect(output).not.toContain('password-secret');
    expect(output).not.toContain('password-hash-secret');
    expect(output).not.toContain('query-private@example.test');
    expect(output).not.toContain('query-token-secret');
    expect(output).not.toContain('route-private-address');
    expect(output).not.toContain('person-private@redaction.test');
    expect(output).not.toContain('private-address-987');
    expect(output).not.toContain('customer-private@redaction.test');
    expect(output).not.toContain('customer-address-secret');
    expect(output).not.toContain('access-token-secret');
    expect(output).not.toContain('token-secret');
    expect(output).not.toContain('refresh-token-secret');
    expect(output).not.toContain('refresh-hash-secret');
    expect(output).not.toContain('+251911234567');
  });
});
