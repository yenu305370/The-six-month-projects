import { readFile } from 'node:fs/promises';

const logPath = process.env.DEMO_LOG_PATH;
const requestId = process.env.DEMO_REQUEST_ID;
if (!logPath || !requestId) {
  throw new Error('Set DEMO_LOG_PATH and DEMO_REQUEST_ID.');
}

const lines = (await readFile(logPath, 'utf8')).split(/\r?\n/);
const correlatedLines = lines.filter((line) => line.includes(requestId));
const milestones = [
  'HTTP request completed',
  'Order created',
  'Order confirmation queued',
  'Notification job started',
  'Notification email delivered',
  'Queue job completed',
];

for (const milestone of milestones) {
  if (!correlatedLines.some((line) => line.includes(milestone))) {
    throw new Error(`No correlated log line found for: ${milestone}`);
  }
}

const secretPatterns = [
  /Bearer\s+(?!\[REDACTED\])[\w._~+/-]+/i,
  /\beyJ[\w-]{8,}\.[\w-]{8,}\.[\w-]{8,}\b/,
  /\b[\w.%+-]+@[\w.-]+\.[A-Za-z]{2,}\b/,
  /\b(?:\d{1,3}\.){3}\d{1,3}\b/,
  /\b\d{1,5}\s+[A-Za-z0-9.'-]+(?:\s+[A-Za-z0-9.'-]+){0,3}\s+(?:Street|St|Road|Rd|Avenue|Ave|Boulevard|Blvd)\b/i,
];
for (const [index, line] of lines.entries()) {
  if (secretPatterns.some((pattern) => pattern.test(line))) {
    throw new Error(`Potential token or address in log line ${index + 1}.`);
  }
}

console.log(
  `Verified ${milestones.length} correlation milestones and no token/address patterns.`,
);
