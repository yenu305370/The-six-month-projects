#!/usr/bin/env sh
set -eu

cd "$(dirname "$0")"
npm run build

log_file="$(mktemp)"
port="${PORT:-3107}"
api_key="day60-log-check-api-key"
authorization_token="day60-log-check-authorization"
authorization="Bearer $authorization_token"
phone="+251911234567"

API_KEY="$api_key" \
STAFF_API_KEY="day60-log-check-staff-key" \
NODE_ENV=production \
LOG_LEVEL=info \
PORT="$port" \
node dist/src/main.js >"$log_file" 2>&1 &
server_pid=$!

cleanup() {
  kill "$server_pid" 2>/dev/null || true
  wait "$server_pid" 2>/dev/null || true
  rm -f "$log_file"
}
trap cleanup EXIT INT TERM

ready=false
attempt=0
while [ "$attempt" -lt 30 ]; do
  if curl --silent --fail "http://127.0.0.1:$port/api/v1/restaurants" \
    -H "x-api-key: $api_key" >/dev/null; then
    ready=true
    break
  fi
  sleep 1
  attempt=$((attempt + 1))
done

if [ "$ready" != true ]; then
  cat "$log_file"
  echo "API failed to start on port $port." >&2
  exit 1
fi

if curl --silent --fail "http://127.0.0.1:$port/docs" >/dev/null; then
  echo "Swagger UI is available in production." >&2
  exit 1
fi

if curl --silent --fail "http://127.0.0.1:$port/docs/openapi.json" >/dev/null; then
  echo "Swagger JSON is available in production." >&2
  exit 1
fi

curl --silent --show-error --fail \
  -X POST "http://127.0.0.1:$port/api/v1/orders" \
  -H "Authorization: $authorization" \
  -H "x-api-key: $api_key" \
  -H 'Content-Type: application/json' \
  --data "{\"customer\":\"Log check\",\"area\":\"Bole\",\"restaurantId\":1,\"lines\":[{\"dishId\":1,\"quantity\":1}],\"paymentMethod\":\"telebirr\",\"teleBirrPhone\":\"$phone\"}" \
  >/dev/null

if grep -F \
  -e "$authorization" \
  -e "$authorization_token" \
  -e "$api_key" \
  -e "$phone" \
  "$log_file"; then
  echo "Unredacted authorization, API key, or phone value found in logs." >&2
  exit 1
fi

node --input-type=module - "$log_file" <<'NODE'
import { readFile } from 'node:fs/promises';

const log = await readFile(process.argv[2], 'utf8');
const entries = log
  .split(/\r?\n/)
  .filter(Boolean)
  .map((line) => JSON.parse(line));
const order = entries.find((entry) => entry.msg === 'Order created');
const request = entries.find(
  (entry) =>
    entry.msg === 'HTTP request completed' &&
    entry.path === '/api/v1/orders',
);

if (!order?.requestId || order.requestId !== request?.requestId) {
  throw new Error('Order and request log lines do not share a request ID.');
}
NODE

echo "Structured log check passed: authorization, API key, and phone are redacted."
