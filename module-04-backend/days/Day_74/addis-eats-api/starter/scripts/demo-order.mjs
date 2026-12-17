import 'dotenv/config';
import { randomUUID } from 'node:crypto';

const baseUrl = (process.env.BASE_URL ?? 'http://localhost:3000').replace(
  /\/$/,
  '',
);
const email = process.env.DEMO_EMAIL ?? 'almaz@example.test';
const password = process.env.SEED_USER_PASSWORD;

if (!password) {
  throw new Error('Set SEED_USER_PASSWORD in the local environment.');
}

async function post(path, body, headers = {}) {
  const response = await fetch(`${baseUrl}${path}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    throw new Error(`${path} failed with HTTP ${response.status}.`);
  }
  return response.json();
}

const session = await post('/api/v1/auth/login', { email, password });
if (typeof session.accessToken !== 'string') {
  throw new Error('Login response did not contain an access token.');
}

const requestId = randomUUID();
const order = await post(
  '/api/v1/orders',
  {
    customer: 'Day 74 demo order',
    area: 'Bole',
    restaurantId: 1,
    lines: [{ dishId: 1, quantity: 1 }],
    paymentMethod: 'cash',
  },
  {
    authorization: `Bearer ${session.accessToken}`,
    'x-request-id': requestId,
  },
);

console.log(`requestId=${requestId}`);
console.log(`orderId=${order.id}`);
console.log(`status=${order.status}`);
