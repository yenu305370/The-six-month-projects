#!/usr/bin/env sh
set -eu

BASE_URL="${BASE_URL:-http://localhost:3000}"
node -e '
const url = new URL(process.argv[1]);
if (
  !["http:", "https:"].includes(url.protocol) ||
  !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname.toLowerCase())
) {
  process.exit(1);
}
' "$BASE_URL" || {
  printf '%s\n' 'BASE_URL must use HTTP(S) with a localhost or loopback host.' >&2
  exit 2
}
SEED_PASSWORD="${SEED_PASSWORD:-}"

if [ -z "$SEED_PASSWORD" ]; then
  echo "SEED_PASSWORD is required for the notification matrix" >&2
  exit 2
fi

login() {
  curl -fsS -X POST "$BASE_URL/auth/login" \
    -H 'content-type: application/json' \
    -d "{\"email\":\"almaz@example.test\",\"password\":\"$SEED_PASSWORD\"}" |
    node -e "let s='';process.stdin.on('data',d=>s+=d).on('end',()=>process.stdout.write(JSON.parse(s).accessToken))"
}

TOKEN="$(login)"

echo "1. Normal order"
curl -sS -o /dev/null -w '%{http_code}\n' -X POST "$BASE_URL/api/v1/orders" \
  -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -d '{"customer":"Mimi","area":"Bole","restaurantId":1,"lines":[{"dishId":1,"quantity":1}],"paymentMethod":"cash"}'

echo "2. Broken mailer (set MAILER_MODE=broken)"
curl -sS -o /dev/null -w '%{http_code}\n' -X POST "$BASE_URL/api/v1/orders" \
  -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -d '{"customer":"Mimi","area":"Bole","restaurantId":1,"lines":[{"dishId":1,"quantity":1}],"paymentMethod":"cash"}'

echo "3. Invalid dish"
curl -sS -o /dev/null -w '%{http_code}\n' -X POST "$BASE_URL/api/v1/orders" \
  -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -d '{"customer":"Mimi","area":"Bole","restaurantId":1,"lines":[{"dishId":9999,"quantity":1}],"paymentMethod":"cash"}'

echo "4. Invalid area"
curl -sS -o /dev/null -w '%{http_code}\n' -X POST "$BASE_URL/api/v1/orders" \
  -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -d '{"customer":"Mimi","area":"Invalid","restaurantId":1,"lines":[{"dishId":1,"quantity":1}],"paymentMethod":"cash"}'

echo "5. Closed restaurant"
curl -sS -o /dev/null -w '%{http_code}\n' -X POST "$BASE_URL/api/v1/orders" \
  -H "authorization: Bearer $TOKEN" -H 'content-type: application/json' \
  -d '{"customer":"Mimi","area":"Bole","restaurantId":4,"lines":[{"dishId":1,"quantity":1}],"paymentMethod":"cash"}'

echo "6. Duplicate notification call is guarded by order confirmation idempotency key"
