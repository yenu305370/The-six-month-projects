import { randomBytes } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Server } from 'node:http';
import { request as httpRequest } from 'node:http';

process.env.JWT_ACCESS_SECRET ??= randomBytes(32).toString('hex');
process.env.JWT_REFRESH_SECRET ??= randomBytes(32).toString('hex');

const testJwt = new JwtService({ secret: process.env.JWT_ACCESS_SECRET });
export const TEST_ACCESS_TOKENS = {
  customer: testJwt.sign(
    {
      sub: 'seed-customer-1',
      email: 'almaz@example.test',
      roles: ['customer'],
      tokenUse: 'access',
    },
    { algorithm: 'HS256', expiresIn: 3600 },
  ),
  customer2: testJwt.sign(
    {
      sub: 'seed-customer-2',
      email: 'dawit@example.test',
      roles: ['customer'],
      tokenUse: 'access',
    },
    { algorithm: 'HS256', expiresIn: 3600 },
  ),
  restaurant: testJwt.sign(
    {
      sub: 'seed-restaurant-1',
      email: 'restaurant@example.test',
      roles: ['restaurant'],
      restaurantId: 1,
      tokenUse: 'access',
    },
    { algorithm: 'HS256', expiresIn: 3600 },
  ),
  restaurant2: testJwt.sign(
    {
      sub: 'seed-restaurant-2',
      email: 'restaurant2@example.test',
      roles: ['restaurant'],
      restaurantId: 2,
      tokenUse: 'access',
    },
    { algorithm: 'HS256', expiresIn: 3600 },
  ),
  courier: testJwt.sign(
    {
      sub: 'seed-courier-1',
      email: 'courier@example.test',
      roles: ['courier'],
      tokenUse: 'access',
    },
    { algorithm: 'HS256', expiresIn: 3600 },
  ),
  staff: testJwt.sign(
    {
      sub: 'test-staff',
      email: 'staff@example.test',
      roles: ['staff'],
      tokenUse: 'access',
    },
    { algorithm: 'HS256', expiresIn: 3600 },
  ),
};

type TestResponse = {
  statusCode: number;
  headers: Record<string, string | string[] | undefined>;
  body: Record<string, unknown> & { data?: unknown };
  text: string;
};

class ApiTestRequest {
  constructor(
    private readonly app: INestApplication,
    private readonly method: string,
    private readonly path: string,
  ) {}

  private headers: Record<string, string> = {};
  private body: unknown;

  set(name: string, value: string): this {
    this.headers[name.toLowerCase()] = value;
    return this;
  }

  send(body: unknown): this {
    this.body = body;
    return this;
  }

  async expect(statusCode: number): Promise<TestResponse> {
    const server = this.app.getHttpServer() as Server;
    if (!server.listening) {
      await new Promise<void>((resolve, reject) => {
        server.once('error', reject);
        server.listen(0, '127.0.0.1', resolve);
      });
    }

    const address = server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Test server is not listening on a TCP port');
    }

    const payload =
      this.body === undefined ? undefined : JSON.stringify(this.body);
    if (payload !== undefined) {
      this.headers['content-type'] = 'application/json';
      this.headers['content-length'] = String(Buffer.byteLength(payload));
    }

    const response = await new Promise<TestResponse>((resolve, reject) => {
      const req = httpRequest(
        {
          hostname: '127.0.0.1',
          port: address.port,
          method: this.method,
          path: this.path,
          headers: this.headers,
        },
        (res) => {
          const chunks: Buffer[] = [];
          res.on('data', (chunk: Buffer) => chunks.push(chunk));
          res.on('end', () => {
            const text = Buffer.concat(chunks).toString('utf8');
            let body: Record<string, unknown> & { data?: unknown } = {};
            if (text) {
              try {
                body = JSON.parse(text) as Record<string, unknown> & {
                  data?: unknown;
                };
              } catch {
                body = {};
              }
            }
            resolve({
              statusCode: res.statusCode ?? 0,
              headers: res.headers,
              body,
              text,
            });
          });
        },
      );
      req.once('error', reject);
      if (payload !== undefined) {
        req.write(payload);
      }
      req.end();
    });

    if (response.statusCode !== statusCode) {
      throw new Error(
        `Expected HTTP ${statusCode}, received ${response.statusCode}: ${JSON.stringify(response.body)}`,
      );
    }
    return response;
  }
}

export function rawApiRequest(app: INestApplication) {
  return {
    get: (path: string) => new ApiTestRequest(app, 'GET', path),
    post: (path: string) => new ApiTestRequest(app, 'POST', path),
    patch: (path: string) => new ApiTestRequest(app, 'PATCH', path),
    delete: (path: string) => new ApiTestRequest(app, 'DELETE', path),
  };
}

export function apiRequest(
  app: INestApplication,
  role:
    | 'customer'
    | 'customer2'
    | 'restaurant'
    | 'restaurant2'
    | 'courier'
    | 'staff' = 'customer',
) {
  const requestWithAuth = (method: string, path: string) =>
    new ApiTestRequest(app, method, path).set(
      'authorization',
      `Bearer ${TEST_ACCESS_TOKENS[role]}`,
    );
  return {
    get: (path: string) => requestWithAuth('GET', path),
    post: (path: string) => requestWithAuth('POST', path),
    patch: (path: string) => requestWithAuth('PATCH', path),
    delete: (path: string) => requestWithAuth('DELETE', path),
  };
}
