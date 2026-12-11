import { spawn } from 'node:child_process';
import { randomBytes } from 'node:crypto';
import { finished } from 'node:stream/promises';
import { setTimeout as delay } from 'node:timers/promises';

const cwd = new URL('.', import.meta.url);
const port = process.env.PORT ?? '3199';
const baseUrl = `http://127.0.0.1:${port}/api/v1`;
const accessSecret = randomBytes(32).toString('hex');
const refreshSecret = randomBytes(32).toString('hex');
const password = randomBytes(24).toString('hex');
const email = `auth-flow-${randomBytes(8).toString('hex')}@example.test`;
let server;
let logs = '';

function runBuild() {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.platform === 'win32' ? 'npm.cmd' : 'npm',
      ['run', 'build'],
      {
        cwd,
        env: process.env,
        shell: process.platform === 'win32',
        stdio: 'inherit',
      },
    );
    child.once('error', reject);
    child.once('exit', (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Build failed with exit code ${code}.`));
    });
  });
}

function request(path, init) {
  return fetch(`${baseUrl}${path}`, init);
}

async function expectStatus(response, expected, description) {
  if (response.status !== expected) {
    const body = await response.text();
    throw new Error(
      `${description}: expected HTTP ${expected}, received ${response.status}: ${body}`,
    );
  }
}

async function responseJson(response) {
  return response.json();
}

function assertNoCredentialHashes(value) {
  if (
    value === null ||
    typeof value !== 'object'
  ) {
    return;
  }
  if ('passwordHash' in value || 'refreshTokenHash' in value) {
    throw new Error('An auth response exposed a stored credential hash.');
  }
  for (const nested of Object.values(value)) {
    assertNoCredentialHashes(nested);
  }
}

async function startServer() {
  server = spawn(process.execPath, ['dist/src/main.js'], {
    cwd,
    env: {
      ...process.env,
      JWT_ACCESS_SECRET: accessSecret,
      JWT_REFRESH_SECRET: refreshSecret,
      JWT_ACCESS_TTL_SECONDS: '3',
      NODE_ENV: 'production',
      LOG_LEVEL: 'info',
      PORT: port,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  server.stdout.setEncoding('utf8').on('data', (chunk) => {
    logs += chunk;
  });
  server.stderr.setEncoding('utf8').on('data', (chunk) => {
    logs += chunk;
  });

  for (let attempt = 0; attempt < 30; attempt += 1) {
    if (server.exitCode !== null) {
      throw new Error(`API exited before becoming ready (code ${server.exitCode}).`);
    }
    try {
      const response = await request('/restaurants');
      if (response.ok) return;
    } catch {
      // The service is not listening yet; retry below.
    }
    await delay(500);
  }
  throw new Error(`API did not start on port ${port} within 15 seconds.`);
}

async function stopServer() {
  if (!server || server.exitCode !== null) return;
  server.kill();
  await Promise.race([
    new Promise((resolve) => server.once('exit', resolve)),
    delay(5000).then(() => {
      if (server.exitCode === null) server.kill('SIGKILL');
    }),
  ]);
}

try {
  await runBuild();
  await startServer();

  const registrationResponse = await request('/auth/register', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  await expectStatus(registrationResponse, 201, 'Registration');
  const registration = await responseJson(registrationResponse);
  assertNoCredentialHashes(registration);

  const loginResponse = await request('/auth/login', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  await expectStatus(loginResponse, 200, 'Login');
  const login = await responseJson(loginResponse);
  assertNoCredentialHashes(login);
  if (!login.accessToken || !login.refreshToken) {
    throw new Error('Login did not return both tokens.');
  }

  const publicRestaurants = await request('/restaurants');
  await expectStatus(publicRestaurants, 200, 'Public restaurants');

  const unauthorizedOrders = await request('/orders');
  await expectStatus(unauthorizedOrders, 401, 'Orders without a token');

  const meResponse = await request('/auth/me', {
    headers: { authorization: `Bearer ${login.accessToken}` },
  });
  await expectStatus(meResponse, 200, 'Authenticated user');
  assertNoCredentialHashes(await responseJson(meResponse));

  const authenticatedOrders = await request('/orders', {
    headers: { authorization: `Bearer ${login.accessToken}` },
  });
  await expectStatus(authenticatedOrders, 200, 'Orders with a token');

  await delay(4000);
  const expiredAccess = await request('/orders', {
    headers: { authorization: `Bearer ${login.accessToken}` },
  });
  await expectStatus(expiredAccess, 401, 'Expired access token');

  const refreshResponse = await request('/auth/refresh', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ refreshToken: login.refreshToken }),
  });
  await expectStatus(refreshResponse, 200, 'Refresh rotation');
  const rotated = await responseJson(refreshResponse);
  assertNoCredentialHashes(rotated);
  if (
    !rotated.accessToken ||
    !rotated.refreshToken ||
    rotated.accessToken === login.accessToken ||
    rotated.refreshToken === login.refreshToken
  ) {
    throw new Error('Refresh did not rotate both tokens.');
  }

  const rotatedOrders = await request('/orders', {
    headers: { authorization: `Bearer ${rotated.accessToken}` },
  });
  await expectStatus(rotatedOrders, 200, 'Orders with the rotated token');

  const replayResponse = await request('/auth/refresh', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ refreshToken: login.refreshToken }),
  });
  await expectStatus(replayResponse, 401, 'Replayed refresh token');

  await stopServer();
  await Promise.all([finished(server.stdout), finished(server.stderr)]);
  for (const secret of [
    accessSecret,
    refreshSecret,
    password,
    login.accessToken,
    login.refreshToken,
    rotated.accessToken,
    rotated.refreshToken,
  ]) {
    if (logs.includes(secret)) {
      throw new Error('A secret or token was written to server logs.');
    }
  }
  if (/passwordHash|refreshTokenHash/.test(logs)) {
    throw new Error('A credential hash field was written to server logs.');
  }

  console.log(
    'Auth flow passed: register, login, public/protected routes, expiry, refresh rotation.',
  );
} finally {
  await stopServer();
}
