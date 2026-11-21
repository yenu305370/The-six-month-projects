import type { INestApplication } from '@nestjs/common';
import type { Server } from 'node:http';
import { request as httpRequest } from 'node:http';

export const TEST_API_KEY = 'test-customer-key';
export const TEST_STAFF_API_KEY = 'test-staff-key';

process.env.API_KEY = TEST_API_KEY;
process.env.STAFF_API_KEY = TEST_STAFF_API_KEY;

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
  };
}

export function apiRequest(
  app: INestApplication,
  role: 'customer' | 'staff' = 'customer',
) {
  const requestWithAuth = (method: string, path: string) =>
    new ApiTestRequest(app, method, path).set(
      'x-api-key',
      role === 'staff' ? TEST_STAFF_API_KEY : TEST_API_KEY,
    );
  return {
    get: (path: string) => requestWithAuth('GET', path),
    post: (path: string) => requestWithAuth('POST', path),
    patch: (path: string) => requestWithAuth('PATCH', path),
    delete: (path: string) => requestWithAuth('DELETE', path),
  };
}
