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
        },
        body: {
          password: 'password-secret',
          passwordHash: 'password-hash-secret',
          refreshToken: 'refresh-token-secret',
          refreshTokenHash: 'refresh-hash-secret',
          teleBirrPhone: '+251911234567',
        },
      },
      customer: { phone: '+251911234567' },
    });

    const entry = JSON.parse(output) as {
      req: {
        headers: Record<string, string>;
        body: Record<string, string>;
      };
      customer: Record<string, string>;
    };
    expect(entry.req.headers.authorization).toBe('[REDACTED]');
    expect(entry.req.body.password).toBe('[REDACTED]');
    expect(entry.req.body.passwordHash).toBe('[REDACTED]');
    expect(entry.req.body.refreshToken).toBe('[REDACTED]');
    expect(entry.req.body.refreshTokenHash).toBe('[REDACTED]');
    expect(entry.req.body.teleBirrPhone).toBe('[REDACTED]');
    expect(entry.customer.phone).toBe('[REDACTED]');
    expect(output).not.toContain('authorization-secret');
    expect(output).not.toContain('password-secret');
    expect(output).not.toContain('password-hash-secret');
    expect(output).not.toContain('refresh-token-secret');
    expect(output).not.toContain('refresh-hash-secret');
    expect(output).not.toContain('+251911234567');
  });
});
