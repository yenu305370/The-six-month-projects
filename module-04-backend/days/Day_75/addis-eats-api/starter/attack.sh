#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://127.0.0.1:3000}"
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
API_URL="${BASE_URL%/}/api/v1"
SCRIPT_DIR="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)"
ALLOWED_ORIGIN="${CORS_ALLOWED_ORIGIN:-http://localhost:5173}"
DISALLOWED_ORIGIN="${ATTACK_DISALLOWED_ORIGIN:-http://localhost:4173}"

fail() {
  printf 'FAIL: %s\n' "$1" >&2
  exit 1
}

pass() {
  printf 'PASS %s: %s\n' "$1" "$2"
}

request() {
  local method="$1"
  local url="$2"
  shift 2
  curl -sS -i -X "$method" "$url" "$@"
}

post_file() {
  local url="$1"
  local file="$2"
  local request_id="${3:-security-attack}"
  request POST "$url" \
    -H 'Content-Type: application/json' \
    -H "X-Request-Id: $request_id" \
    --data-binary "@$file"
}

post_json() {
  local url="$1"
  local body="$2"
  local request_id="${3:-security-attack}"
  printf '%s' "$body" |
    curl -sS -i -X POST "$url" \
      -H 'Content-Type: application/json' \
      -H "X-Request-Id: $request_id" \
      --data-binary @-
}

status_code() {
  printf '%s\n' "$1" | head -n 1 | awk '{print $2}'
}

header_value() {
  local response="$1"
  local name
  name="$(printf '%s' "$2" | tr '[:upper:]' '[:lower:]')"
  printf '%s' "$response" |
    awk -v target="$name" '
      {
        sub(/\r$/, "")
        separator = index($0, ":")
        if (separator > 0 && tolower(substr($0, 1, separator - 1)) == target) {
          sub(/^[^:]*:[[:space:]]*/, "")
          print
          exit
        }
      }
    '
}

response_body() {
  local response="$1"
  printf '%s' "${response#*$'\r\n\r\n'}"
}

assert_status() {
  local response="$1"
  local expected="$2"
  local actual
  actual="$(status_code "$response")"
  [[ "$actual" == "$expected" ]] ||
    fail "expected HTTP $expected, received HTTP ${actual:-unknown}"
}

assert_security_headers() {
  local response="$1"
  local powered_by hsts
  powered_by="$(header_value "$response" 'X-Powered-By')"
  hsts="$(header_value "$response" 'Strict-Transport-Security')"
  [[ -z "$powered_by" ]] || fail "response exposed X-Powered-By: $powered_by"
  [[ -n "$hsts" ]] || fail 'response did not include Strict-Transport-Security'
}

assert_no_stack() {
  local body
  body="$(response_body "$1")"
  if printf '%s' "$body" | grep -Eiq '"stack(trace)?"|at [[:alnum:]_./\\-]+\('; then
    fail 'an error response exposed a stack trace'
  fi
}

assert_error_shape() {
  local response="$1"
  local expected_status="$2"
  local expected_request_id="$3"
  local body header_id
  body="$(response_body "$response")"
  header_id="$(header_value "$response" 'X-Request-Id')"
  [[ "$header_id" == "$expected_request_id" ]] ||
    fail "expected X-Request-Id $expected_request_id, received ${header_id:-none}"
  printf '%s' "$body" |
    EXPECTED_STATUS="$expected_status" \
    EXPECTED_REQUEST_ID="$expected_request_id" \
      node -e '
        let body = "";
        process.stdin.on("data", chunk => body += chunk);
        process.stdin.on("end", () => {
          try {
            const value = JSON.parse(body);
            const valid =
              value.statusCode === Number(process.env.EXPECTED_STATUS) &&
              typeof value.message === "string" &&
              typeof value.path === "string" &&
              typeof value.timestamp === "string" &&
              !Number.isNaN(Date.parse(value.timestamp)) &&
              value.requestId === process.env.EXPECTED_REQUEST_ID;
            if (!valid) process.exitCode = 1;
          } catch {
            process.exitCode = 1;
          }
        });
      ' || fail 'error response did not match the standard error shape'
  assert_no_stack "$response"
  assert_security_headers "$response"
}

assert_retry_after() {
  local value
  value="$(header_value "$1" 'Retry-After')"
  [[ "$value" =~ ^[1-9][0-9]*$ ]] ||
    fail "expected a positive Retry-After value, received ${value:-none}"
}

ensure_api_is_ready() {
  local response
  response="$(request GET "${BASE_URL%/}/health")" ||
    fail "could not connect to $BASE_URL"
  assert_status "$response" 200
}

ensure_api_is_ready

response="$(request GET "${BASE_URL%/}/health")"
assert_status "$response" 200
assert_security_headers "$response"
if [[ "$(header_value "$response" 'X-Powered-By')" ]]; then
  fail 'X-Powered-By was present'
fi
pass 1 'Helmet headers: HSTS present and X-Powered-By absent'

response="$(
  request OPTIONS "$API_URL/restaurants" \
    -H "Origin: $ALLOWED_ORIGIN" \
    -H 'Access-Control-Request-Method: GET' \
    -H 'Access-Control-Request-Headers: authorization,x-request-id'
)"
assert_status "$response" 204
assert_security_headers "$response"
[[ "$(header_value "$response" 'Access-Control-Allow-Origin')" == "$ALLOWED_ORIGIN" ]] ||
  fail 'allowed-origin preflight did not echo the configured origin'
[[ "$(header_value "$response" 'Access-Control-Allow-Credentials')" == 'true' ]] ||
  fail 'allowed-origin preflight did not enable credentials'
[[ "$(header_value "$response" 'Access-Control-Allow-Methods')" == *'GET'* ]] ||
  fail 'allowed-origin preflight omitted the GET method'
pass 2 'allowed-origin CORS preflight returns credentials and explicit methods'

response="$(
  request GET "$API_URL/restaurants" \
    -H "Origin: $DISALLOWED_ORIGIN"
)"
assert_status "$response" 200
assert_security_headers "$response"
[[ -z "$(header_value "$response" 'Access-Control-Allow-Origin')" ]] ||
  fail 'disallowed origin received Access-Control-Allow-Origin'
pass 3 'unlisted origin receives no CORS allow-origin header'

request_id='attack-mass-assignment'
response="$(post_file "$API_URL/auth/register" "$SCRIPT_DIR/bad-bodies/mass-assignment.json" "$request_id")"
assert_status "$response" 400
assert_error_shape "$response" 400 "$request_id"
pass 4 'registration rejects injected roles with HTTP 400'

request_id='attack-nosql'
response="$(post_file "$API_URL/auth/register" "$SCRIPT_DIR/bad-bodies/nosql.json" "$request_id")"
assert_status "$response" 400
assert_error_shape "$response" 400 "$request_id"
pass 5 'registration rejects an object-valued NoSQL operator'

request_id='attack-oversized'
response="$(
  node "$SCRIPT_DIR/bad-bodies/oversized.mjs" |
    curl -sS -i -X POST "$API_URL/orders" \
      -H 'Content-Type: application/json' \
      -H "X-Request-Id: $request_id" \
      --data-binary @-
)"
assert_status "$response" 413
assert_error_shape "$response" 413 "$request_id"
pass 6 '20,000-byte body receives a safe HTTP 413'

request_id='attack-safe-error'
response="$(request GET "$API_URL/restaurants/999999" -H "X-Request-Id: $request_id")"
assert_status "$response" 404
assert_error_shape "$response" 404 "$request_id"
pass 7 '404 response keeps the standard shape and contains no stack trace'

for attempt in 1 2 3 4 5; do
  response="$(
    post_json "$API_URL/auth/login" \
      '{"email":"wrong-user@example.test","password":"definitely-wrong"}' \
      "attack-login-$attempt"
  )"
  assert_status "$response" 401
  assert_error_shape "$response" 401 "attack-login-$attempt"
done
request_id='attack-login-6'
response="$(
  post_json "$API_URL/auth/login" \
    '{"email":"wrong-user@example.test","password":"definitely-wrong"}' \
    "$request_id"
)"
assert_status "$response" 429
assert_error_shape "$response" 429 "$request_id"
assert_retry_after "$response"
pass 8 'six wrong logins produce five 401s then a 429 with Retry-After'

for attempt in 1 2 3; do
  request_id="attack-register-$attempt"
  response="$(
    post_json "$API_URL/auth/register" \
      '{"email":"not-an-email","password":"short"}' \
      "$request_id"
  )"
  assert_status "$response" 400
  assert_error_shape "$response" 400 "$request_id"
done
registration_throttled=false
for attempt in 1 2 3 4 5 6; do
  request_id="attack-register-limit-$attempt"
  response="$(
    post_json "$API_URL/auth/register" \
      '{"email":"not-an-email","password":"short"}' \
      "$request_id"
  )"
  if [[ "$(status_code "$response")" == 429 ]]; then
    assert_error_shape "$response" 429 "$request_id"
    assert_retry_after "$response"
    registration_throttled=true
    break
  fi
  assert_status "$response" 400
  assert_error_shape "$response" 400 "$request_id"
done
[[ "$registration_throttled" == true ]] ||
  fail 'registration did not throttle within six additional attempts'

refresh_throttled=false
for attempt in 1 2 3 4 5 6; do
  request_id="attack-refresh-$attempt"
  response="$(
    post_json "$API_URL/auth/refresh" \
      '{"refreshToken":"this-is-not-a-valid-refresh-token-000000000000"}' \
      "$request_id"
  )"
  if [[ "$(status_code "$response")" == 429 ]]; then
    assert_error_shape "$response" 429 "$request_id"
    assert_retry_after "$response"
    refresh_throttled=true
    break
  fi
  assert_status "$response" 401
  assert_error_shape "$response" 401 "$request_id"
done
[[ "$refresh_throttled" == true ]] ||
  fail 'refresh did not throttle within six additional attempts'
pass 9 'registration and refresh are each capped at five per minute'

started_at="$SECONDS"
for ((attempt = 1; attempt <= 301; attempt++)); do
  status="$(
    curl -sS -o /dev/null -w '%{http_code}' \
      "$API_URL/restaurants/1"
  )"
  if (( attempt <= 300 )); then
    [[ "$status" == 200 ]] || fail "default throttle blocked restaurant read $attempt with HTTP $status"
  else
    [[ "$status" == 429 ]] || fail "expected default throttle on request 301, received HTTP $status"
  fi
done
(( SECONDS - started_at < 60 )) || fail 'global throttle check exceeded its one-minute window'

started_at="$SECONDS"
for ((attempt = 1; attempt <= 400; attempt++)); do
  status="$(
    curl -sS -o /dev/null -w '%{http_code}' \
      "$API_URL/restaurants"
  )"
  [[ "$status" == 200 ]] || fail "restaurant list read $attempt returned HTTP $status"
done
(( SECONDS - started_at < 60 )) || fail '400 restaurant reads exceeded one minute'

started_at="$SECONDS"
for ((attempt = 1; attempt <= 320; attempt++)); do
  status="$(
    curl -sS -o /dev/null -w '%{http_code}' \
      "${BASE_URL%/}/health"
  )"
  [[ "$status" == 200 ]] || fail "health request $attempt returned HTTP $status"
done
(( SECONDS - started_at < 60 )) || fail 'health exemption check exceeded one minute'
pass 10 '301st default request throttled; 400 restaurant reads and 320 health checks pass'
