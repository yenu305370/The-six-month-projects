#!/usr/bin/env bash
set -euo pipefail

STARTED_AT="$(date +%s)"
STARTER_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DAY_DIR="$(cd "$STARTER_DIR/../.." && pwd)"
DAY_73_DIR="$DAY_DIR/../Day_73"
cd "$STARTER_DIR"

if ! cmp -s "$DAY_DIR/docs/GAPS.md" "$DAY_73_DIR/docs/GAPS.md"; then
  echo "GAPS.md differs from the accepted Day 73 record." >&2
  exit 1
fi
if ! cmp -s "$STARTER_DIR/SECURITY.md" "$DAY_73_DIR/addis-eats-api/starter/SECURITY.md"; then
  echo "SECURITY.md differs from the accepted Day 73 record." >&2
  exit 1
fi

npm run lint
npm test
npm run test:e2e
npm run test:ws
npm run openapi:export
npm run postman:build
node scripts/check-openapi.mjs
DEMO_LOG_PATH="${DEMO_LOG_PATH:?Set DEMO_LOG_PATH to the captured API log file.}"
DEMO_REQUEST_ID="${DEMO_REQUEST_ID:?Set DEMO_REQUEST_ID from demo-order.mjs.}"
node scripts/verify-demo-logs.mjs

ELAPSED="$(( $(date +%s) - STARTED_AT ))"
if (( ELAPSED >= 1800 )); then
  echo "Final verification took ${ELAPSED}s; the 30-minute target was exceeded." >&2
  exit 1
fi
echo "Final verification passed in ${ELAPSED}s."
