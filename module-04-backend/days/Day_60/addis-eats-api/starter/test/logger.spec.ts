import { Writable } from 'node:stream';
import pino from 'pino';
import { describe, expect, it } from 'vitest';
import { loggerOptions } from '../logger.config.js';

describe('structured logger redaction', () => {
  it('redacts authorization, API keys, and phone fields in structured values', () => {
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
          'x-api-key': 'customer-api-key-secret',
        },
        body: { teleBirrPhone: '+251911234567' },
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
    expect(entry.req.headers['x-api-key']).toBe('[REDACTED]');
    expect(entry.req.body.teleBirrPhone).toBe('[REDACTED]');
    expect(entry.customer.phone).toBe('[REDACTED]');
    expect(output).not.toContain('authorization-secret');
    expect(output).not.toContain('customer-api-key-secret');
    expect(output).not.toContain('+251911234567');
  });
});
