import { readFile } from 'node:fs/promises';

const openapi = JSON.parse(
  await readFile(new URL('../openapi.json', import.meta.url), 'utf8'),
);
const collection = JSON.parse(
  await readFile(
    new URL('../postman/addis-eats.postman_collection.json', import.meta.url),
    'utf8',
  ),
);
const design = await readFile(
  new URL('../../../docs/DESIGN.md', import.meta.url),
  'utf8',
);
const imported = collection.item.find(
  (folder) => folder.name === '00 OpenAPI Route Import',
);
if (!imported) throw new Error('The OpenAPI import folder is missing.');

const methods = new Set([
  'get',
  'post',
  'put',
  'patch',
  'delete',
  'options',
  'head',
]);
const operations = [];
const operationByRoute = new Map();
for (const [path, pathItem] of Object.entries(openapi.paths ?? {})) {
  for (const [method, operation] of Object.entries(pathItem)) {
    if (!methods.has(method)) continue;
    if (!operation.tags?.length) {
      throw new Error(`${method.toUpperCase()} ${path} has no tag.`);
    }
    if (
      !Object.keys(operation.responses ?? {}).some(
        (status) => Number(status) >= 400,
      )
    ) {
      throw new Error(
        `${method.toUpperCase()} ${path} has no failure response.`,
      );
    }
    operations.push(operation);
    operationByRoute.set(`${method.toUpperCase()} ${path}`, operation);
  }
}

if (imported.item.length !== operations.length) {
  throw new Error(
    `OpenAPI operations (${operations.length}) and imported requests (${imported.item.length}) differ.`,
  );
}

const importedIds = new Set(
  imported.item.map((item) => item.request.description.split('\n')[0]),
);
for (const operation of operations) {
  if (!importedIds.has(operation.operationId)) {
    throw new Error(`Missing imported request: ${operation.operationId}.`);
  }
}

const sectionSeven = design.split(/^# 7 · Divergences found\s*$/m)[1];
if (sectionSeven === undefined || sectionSeven.trim() !== '') {
  throw new Error('DESIGN.md Section 7 must be empty.');
}

const routeRows = design
  .split(/^# 3 · API routes\s*$/m)[1]
  ?.split(/^# 4 · Layers/m)[0]
  ?.split(/\r?\n/)
  .filter((line) => /^\| (GET|POST|PATCH|DELETE) \|/.test(line));
if (!routeRows?.length)
  throw new Error('The DESIGN.md route table is missing.');
for (const row of routeRows) {
  const [method, rawPath, ...columns] = row
    .split('|')
    .slice(1, -1)
    .map((cell) => cell.trim().replace(/^`|`$/g, ''));
  const path = rawPath.replace(/:([A-Za-z0-9_]+)/g, '{$1}');
  const operation = operationByRoute.get(`${method} ${path}`);
  if (!operation)
    throw new Error(
      `Route table entry has no OpenAPI route: ${method} ${path}`,
    );
  const documented = columns
    .at(-1)
    .split(',')
    .map((status) => status.trim())
    .sort();
  const generated = Object.keys(operation.responses)
    .filter((status) => Number(status) >= 400)
    .sort();
  if (documented.join(',') !== generated.join(',')) {
    throw new Error(
      `${method} ${path} failure statuses differ: table=${documented.join(',')} OpenAPI=${generated.join(',')}`,
    );
  }
}

function checkBodies(items) {
  for (const item of items) {
    if (item.item) {
      checkBodies(item.item);
      continue;
    }
    if (!item.request?.body) continue;
    const raw = item.request.body.raw;
    if (typeof raw !== 'string' || raw.trim() === '{}') {
      throw new Error(`Empty request body in collection item: ${item.name}`);
    }
    const parsed = JSON.parse(raw);
    if (
      parsed === null ||
      typeof parsed !== 'object' ||
      Object.keys(parsed).length === 0
    ) {
      throw new Error(`Invalid request body in collection item: ${item.name}`);
    }
  }
}

checkBodies(collection.item);
console.log(
  `Verified ${operations.length} tagged OpenAPI operations, route-table failures, empty Section 7, and non-empty collection bodies.`,
);
