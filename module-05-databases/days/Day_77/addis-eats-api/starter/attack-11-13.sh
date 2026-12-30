#!/usr/bin/env bash
set -euo pipefail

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

if [[ -z "${SEED_USER_PASSWORD:-}" ]]; then
  echo "Set SEED_USER_PASSWORD to the value used when starting the API." >&2
  exit 1
fi

API_URL="${BASE_URL%/}/api/v1"

login() {
  local email="$1"
  local result status body token
  result="$(
    EMAIL="$email" node -e \
      'process.stdout.write(JSON.stringify({email: process.env.EMAIL, password: process.env.SEED_USER_PASSWORD}))' |
      curl -sS -H 'content-type: application/json' --data-binary @- \
        -w $'\n%{http_code}' "${API_URL}/auth/login"
  )"
  status="${result##*$'\n'}"
  body="${result%$'\n'*}"
  if [[ "$status" != "200" ]]; then
    echo "Login failed for ${email} (HTTP ${status}). Check the API and seed password." >&2
    exit 1
  fi
  printf '%s' "$body" | node -e \
    'let body = ""; process.stdin.on("data", chunk => body += chunk); process.stdin.on("end", () => process.stdout.write(JSON.parse(body).accessToken ?? ""));'
}

customer_token="$(login 'almaz@example.test')"
restaurant_token="$(login 'restaurant@example.test')"

expect_status() {
  local label="$1"
  local token="$2"
  local method="$3"
  local path="$4"
  local expected="$5"
  local body="${6:-}"
  local actual
  if [[ -n "$body" ]]; then
    actual="$(
      printf '%s' "$body" |
        curl -sS -o /dev/null -w '%{http_code}' \
          -X "$method" \
          -H "authorization: Bearer ${token}" \
          -H 'content-type: application/json' \
          --data-binary @- "${API_URL}${path}"
    )"
  else
    actual="$(
      curl -sS -o /dev/null -w '%{http_code}' \
        -X "$method" \
        -H "authorization: Bearer ${token}" \
        "${API_URL}${path}"
    )"
  fi
  if [[ "$actual" != "$expected" ]]; then
    printf 'FAIL %s: expected HTTP %s, received %s\n' \
      "$label" "$expected" "$actual" >&2
    exit 1
  fi
  printf 'PASS %s: HTTP %s\n' "$label" "$actual"
}

expect_status \
  '11 customer cannot create a dish' \
  "$customer_token" POST /dishes 403 \
  '{"name":"Unauthorized menu item","priceSantim":15000,"restaurantId":1}'
expect_status \
  '12 restaurant cannot edit another restaurant dish' \
  "$restaurant_token" PATCH /dishes/3 403 \
  '{"name":"Cross-restaurant edit"}'
expect_status \
  '13 restaurant cannot transfer its dish' \
  "$restaurant_token" PATCH /dishes/1 403 \
  '{"restaurantId":2}'
