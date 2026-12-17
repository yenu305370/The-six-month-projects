import { parentPort, workerData } from 'node:worker_threads';
import { calculateCsvWork } from './csv-work.js';

if (!parentPort) {
  throw new Error('CSV worker must run in a worker thread.');
}

const input: unknown = workerData;
if (
  typeof input !== 'object' ||
  input === null ||
  !('rows' in input) ||
  typeof input.rows !== 'number'
) {
  throw new TypeError('CSV worker requires a numeric rows value.');
}

parentPort.postMessage(calculateCsvWork(input.rows));
