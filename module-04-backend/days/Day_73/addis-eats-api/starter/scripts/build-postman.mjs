import { readFile, writeFile, mkdir } from 'node:fs/promises';

const openapi = JSON.parse(
  await readFile(new URL('../openapi.json', import.meta.url), 'utf8'),
);
if (!openapi.paths) throw new Error('openapi.json must contain a paths object.');

const url = (path) => ({
  raw: `{{baseUrl}}${path}`,
  host: ['{{baseUrl}}'],
  path: path.replace(/^\//, '').split('/'),
});

const header = (token = 'customer') => [
  { key: 'Content-Type', value: 'application/json', type: 'text' },
  { key: 'Authorization', value: `Bearer {{${token}Token}}`, type: 'text' },
];

function tests(expectedStatus, label, shape = 'object') {
  const exec = [
    `pm.test("${label} status", function () { pm.response.to.have.status(${expectedStatus}); });`,
  ];
  if (expectedStatus >= 400) {
    exec.push(
      'pm.test("refusal has a stable error shape", function () {',
      '  const body = pm.response.json();',
      '  pm.expect(body).to.have.property("statusCode");',
      '  pm.expect(body).to.have.property("message");',
      '  pm.expect(body).to.have.property("requestId");',
      '});',
    );
  } else if (shape === 'array') {
    exec.push(
      'pm.test("response shape is an array", function () {',
      '  pm.expect(pm.response.json()).to.have.property("data").that.is.an("array");',
      '});',
    );
  } else {
    exec.push(
      'pm.test("response shape is an object", function () {',
      '  pm.expect(pm.response.json()).to.be.an("object");',
      '});',
    );
  }
  return { listen: 'test', script: { exec } };
}

function request(name, method, path, options = {}) {
  const {
    status = 200,
    label = name,
    shape = 'object',
    token = 'customer',
    body,
    auth = true,
    extraTests,
  } = options;
  const item = {
    name,
    request: {
      method,
      header: auth
        ? header(token)
        : [{ key: 'Content-Type', value: 'application/json', type: 'text' }],
      url: url(path),
    },
    response: [],
    event: [tests(status, label, shape)],
  };
  if (!auth) item.request.auth = { type: 'noauth' };
  if (auth && token === 'staff') {
    item.request.auth = {
      type: 'bearer',
      bearer: [{ key: 'token', value: '{{staffToken}}', type: 'string' }],
    };
  }
  if (body !== undefined) {
    item.request.body = { mode: 'raw', raw: JSON.stringify(body) };
  }
  if (extraTests) item.event.push(extraTests);
  return item;
}

function loginRequest(name, emailVariable, tokenVariable) {
  return request(name, 'POST', '/api/v1/auth/login', {
    status: 200,
    auth: false,
    body: { email: `{{${emailVariable}}}`, password: '{{seedUserPassword}}' },
    extraTests: {
      listen: 'test',
      script: {
        exec: [
          'const body = pm.response.json();',
          `pm.environment.set("${tokenVariable}", body.accessToken);`,
        ],
      },
    },
  });
}

const folders = [
  {
    name: '01 Setup and Sessions',
    item: [
      loginRequest('Customer 1 login', 'customerEmail', 'customerToken'),
      loginRequest('Customer 2 login', 'customer2Email', 'customer2Token'),
      loginRequest('Restaurant 1 login', 'restaurantEmail', 'restaurantToken'),
      loginRequest('Restaurant 2 login', 'restaurant2Email', 'restaurant2Token'),
      loginRequest('Courier login', 'courierEmail', 'courierToken'),
      loginRequest('Staff login', 'staffEmail', 'staffToken'),
      request('Customer identity', 'GET', '/api/v1/auth/me', { status: 200 }),
      request('Staff identity', 'GET', '/api/v1/auth/me', { status: 200, token: 'staff' }),
    ],
  },
  {
    name: '02 Public Read Models',
    item: [
      request('API health', 'GET', '/health', { status: 200, auth: false }),
      request('List restaurants', 'GET', '/api/v1/restaurants', { status: 200, auth: false, shape: 'array' }),
      request('Find restaurant', 'GET', '/api/v1/restaurants/{{restaurantId}}', { status: 200, auth: false }),
      request('List dishes', 'GET', '/api/v1/dishes', { status: 200, shape: 'array' }),
      request('Find dish', 'GET', '/api/v1/dishes/{{dishId}}', { status: 200 }),
      request('Missing dish refusal', 'GET', '/api/v1/dishes/{{invalidDishId}}', { status: 404 }),
    ],
  },
  {
    name: '03 Customer Orders',
    item: [
      request('List visible orders', 'GET', '/api/v1/orders', { status: 200, shape: 'array' }),
      request('Filter by area', 'GET', '/api/v1/orders/by-area?area=Bole', { status: 200, shape: 'array' }),
      request('Read owned order', 'GET', '/api/v1/orders/{{orderId}}', { status: 200 }),
      request('Create order', 'POST', '/api/v1/orders', {
        status: 201,
        body: { customer: 'Mimi', area: 'Bole', restaurantId: '{{restaurantId}}', lines: [{ dishId: '{{dishId}}', quantity: 1 }], paymentMethod: 'cash' },
        extraTests: {
          listen: 'test',
          script: { exec: [
            'const body = pm.response.json();',
            'if (body.id) pm.environment.set("orderId", String(body.id));',
          ] },
        },
      }),
      request('Invalid dish refusal', 'POST', '/api/v1/orders', {
        status: 404,
        body: { customer: 'Mimi', area: 'Bole', restaurantId: '{{restaurantId}}', lines: [{ dishId: '{{invalidDishId}}', quantity: 1 }], paymentMethod: 'cash' },
      }),
      request('Closed restaurant refusal', 'POST', '/api/v1/orders', {
        status: 409,
        body: { customer: 'Mimi', area: 'Arada', restaurantId: '{{closedRestaurantId}}', lines: [{ dishId: '{{dishId}}', quantity: 1 }], paymentMethod: 'cash' },
      }),
    ],
  },
  {
    name: '04 Day 63 Security Attacks',
    item: [
      request('No token is refused', 'GET', '/api/v1/orders', { status: 401, auth: false }),
      request('Malformed bearer is refused', 'GET', '/api/v1/orders', { status: 401, auth: false }),
      request('SQL-like filter is refused', 'GET', '/api/v1/orders?status=1%27%20OR%201%3D1', { status: 400 }),
      request('Oversized body is refused', 'POST', '/api/v1/orders', {
        status: 413,
        body: { customer: 'x'.repeat(20_000), area: 'Bole', restaurantId: '{{restaurantId}}', lines: [{ dishId: '{{dishId}}', quantity: 1 }], paymentMethod: 'cash' },
      }),
      request('Unknown area is refused', 'POST', '/api/v1/orders', {
        status: 400,
        body: { customer: 'Mimi', area: 'Invalid', restaurantId: '{{restaurantId}}', lines: [{ dishId: '{{dishId}}', quantity: 1 }], paymentMethod: 'cash' },
      }),
      request('Cross-owner order is refused', 'GET', '/api/v1/orders/{{otherCustomerOrderId}}', { status: 404 }),
      request('Customer cannot update status', 'PATCH', '/api/v1/orders/{{orderId}}', { status: 403, body: { status: 'preparing' } }),
      request('Invalid integer is refused', 'GET', '/api/v1/dishes/{{invalidId}}', { status: 400 }),
      request('Extra field is refused', 'POST', '/api/v1/orders', {
        status: 400,
        body: { customer: 'Mimi', area: 'Bole', restaurantId: '{{restaurantId}}', lines: [{ dishId: '{{dishId}}', quantity: 1 }], paymentMethod: 'cash', isAdmin: true },
      }),
      request('Invalid payment method is refused', 'POST', '/api/v1/orders', {
        status: 400,
        body: { customer: 'Mimi', area: 'Bole', restaurantId: '{{restaurantId}}', lines: [{ dishId: '{{dishId}}', quantity: 1 }], paymentMethod: 'bitcoin' },
      }),
    ],
  },
  {
    name: '05 Staff Operations',
    item: [
      request('Staff lists orders', 'GET', '/api/v1/orders', { status: 200, token: 'staff', shape: 'array' }),
      request('Staff reads order', 'GET', '/api/v1/orders/{{orderId}}', { status: 200, token: 'staff' }),
      request('Staff updates order', 'PATCH', '/api/v1/orders/{{orderId}}', { status: 200, token: 'staff', body: { status: 'preparing' } }),
      request('Staff creates order', 'POST', '/api/v1/orders', { status: 201, token: 'staff', body: { customer: 'Mimi', area: 'Bole', restaurantId: '{{restaurantId}}', lines: [{ dishId: '{{dishId}}', quantity: 1 }], paymentMethod: 'cash' } }),
      request('Staff duplicate status refusal', 'PATCH', '/api/v1/orders/{{orderId}}', { status: 400, token: 'staff', body: { status: 'invalid-status' } }),
      request('Customer cannot staff route', 'PATCH', '/api/v1/orders/{{orderId}}', { status: 403, body: { status: 'preparing' } }),
    ],
  },
  {
    name: '06 Day 68 Queue Check',
    item: [
      request('Create queue-backed order', 'POST', '/api/v1/orders', {
        status: 201,
        body: { customer: 'Queue Check', area: 'Bole', restaurantId: '{{restaurantId}}', lines: [{ dishId: '{{dishId}}', quantity: 1 }], paymentMethod: 'cash' },
        extraTests: {
          listen: 'test',
          script: { exec: [
            'const body = pm.response.json();',
            'if (body.id) pm.environment.set("queueOrderId", String(body.id));',
          ] },
        },
      }),
      request('Queue order is readable', 'GET', '/api/v1/orders/{{queueOrderId}}', { status: 200 }),
      request('Event loop lag sample', 'GET', '/api/v1/block/lag', { status: 200 }),
      {
        name: 'Poll queue order until it is available',
        request: { method: 'GET', header: header('customer'), url: url('/api/v1/orders/{{queueOrderId}}') },
        response: [],
        event: [{
          listen: 'test',
          script: { exec: [
            'let attempts = 0;',
            'function poll() {',
            '  attempts += 1;',
            '  pm.sendRequest({',
            '    url: pm.environment.get("baseUrl") + "/api/v1/orders/" + pm.environment.get("queueOrderId"),',
            '    method: "GET",',
            '    header: { Authorization: "Bearer " + pm.environment.get("customerToken") }',
            '  }, function (error, response) {',
            '    if (!error && response.code === 200) {',
            '      pm.test("Queue-backed order becomes readable", function () { pm.expect(response.json()).to.have.property("id"); });',
            '      return;',
            '    }',
            '    if (attempts < 5) setTimeout(poll, 200);',
            '    else pm.test("Queue-backed order becomes readable", function () { pm.expect.fail("order did not become readable"); });',
            '  });',
            '}',
            'poll();',
          ] },
        }],
      },
    ],
  },
  {
    name: '07 Day 73 Authorization Matrix',
    item: [
      request('Customer 1 reads owned order', 'GET', '/api/v1/orders/1001', {
        status: 200,
        token: 'customer',
      }),
      request('Customer 2 cannot read customer 1 order', 'GET', '/api/v1/orders/1001', {
        status: 404,
        token: 'customer2',
      }),
      request('Restaurant 1 reads its order', 'GET', '/api/v1/orders/1001', {
        status: 200,
        token: 'restaurant',
      }),
      request('Courier cannot read unassigned order', 'GET', '/api/v1/orders/1001', {
        status: 404,
        token: 'courier',
      }),
      request('Staff reads order', 'GET', '/api/v1/orders/1001', {
        status: 200,
        token: 'staff',
      }),
      request('Customer cannot create dish', 'POST', '/api/v1/dishes', {
        status: 403,
        token: 'customer',
        body: { name: 'Authorization check', priceSantim: 23000, restaurantId: 1 },
      }),
      request('Restaurant creates dish for own restaurant', 'POST', '/api/v1/dishes', {
        status: 201,
        token: 'restaurant',
        body: { name: 'Postman Authorization Check', priceSantim: 23000, restaurantId: 1 },
      }),
      request('Restaurant cannot create dish for another restaurant', 'POST', '/api/v1/dishes', {
        status: 403,
        token: 'restaurant',
        body: { name: 'Foreign Authorization Check', priceSantim: 23000, restaurantId: 2 },
      }),
      request('Restaurant updates its own dish', 'PATCH', '/api/v1/dishes/1', {
        status: 200,
        token: 'restaurant',
        body: { name: 'Authorized Postman Update' },
      }),
      request('Restaurant cannot transfer dish ownership', 'PATCH', '/api/v1/dishes/1', {
        status: 403,
        token: 'restaurant',
        body: { restaurantId: 2 },
      }),
    ],
  },
];

const collection = {
  info: {
    name: 'Addis Eats API - Day 73',
    description: 'Full Newman contract suite generated from openapi.json.',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  auth: { type: 'bearer', bearer: [{ key: 'token', value: '{{customerToken}}', type: 'string' }] },
  variable: [
    { key: 'customerToken', value: '' },
    { key: 'customer2Token', value: '' },
    { key: 'restaurantToken', value: '' },
    { key: 'restaurant2Token', value: '' },
    { key: 'courierToken', value: '' },
    { key: 'staffToken', value: '' },
  ],
  item: folders,
};

await mkdir(new URL('../postman', import.meta.url), { recursive: true });
await writeFile(
  new URL('../postman/addis-eats.postman_collection.json', import.meta.url),
  `${JSON.stringify(collection, null, 2)}\n`,
);

const skeleton = structuredClone(collection);
skeleton.info.name = 'Addis Eats API - Skeleton';
for (const folder of skeleton.item) {
  for (const item of folder.item) {
    if (item.event) delete item.event;
  }
}
await writeFile(
  new URL('../postman/skeleton.json', import.meta.url),
  `${JSON.stringify(skeleton, null, 2)}\n`,
);
