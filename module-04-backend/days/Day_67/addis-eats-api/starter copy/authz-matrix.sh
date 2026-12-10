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
API_URL="${BASE_URL%/}/api/v1"
RULES_FILE="$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd)/rules.md"

if [[ -z "${SEED_USER_PASSWORD:-}" ]]; then
  echo "Set SEED_USER_PASSWORD to the value used when starting the API." >&2
  exit 1
fi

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
  token="$(printf '%s' "$body" | node -e \
    'let body = ""; process.stdin.on("data", chunk => body += chunk); process.stdin.on("end", () => process.stdout.write(JSON.parse(body).accessToken ?? ""));')"
  if [[ -z "$token" ]]; then
    echo "Login response for ${email} did not contain an access token." >&2
    exit 1
  fi
  printf '%s' "$token"
}

declare -A TOKENS
TOKENS[customer1]="$(login 'almaz@example.test')"
TOKENS[customer2]="$(login 'dawit@example.test')"
TOKENS[restaurant]="$(login 'restaurant@example.test')"
TOKENS[courier]="$(login 'courier@example.test')"

trim() {
  local value="$1"
  value="${value#"${value%%[![:space:]]*}"}"
  value="${value%"${value##*[![:space:]]}"}"
  printf '%s' "$value"
}

calls=0
rules=0
while IFS=$'\t' read -r rule method path request_body expected_customer1 expected_customer2 expected_restaurant expected_courier; do
  [[ -z "$rule" ]] && continue
  rules=$((rules + 1))
  for account in customer1 customer2 restaurant courier; do
    expected_variable="expected_${account}"
    expected="${!expected_variable}"
    if [[ "$request_body" == "-" ]]; then
      actual="$(
        curl -sS -o /dev/null -w '%{http_code}' \
          -X "$method" \
          -H "authorization: Bearer ${TOKENS[$account]}" \
          "${BASE_URL%/}${path}"
      )"
    else
      actual="$(
        printf '%s' "$request_body" |
          curl -sS -o /dev/null -w '%{http_code}' \
            -X "$method" \
            -H "authorization: Bearer ${TOKENS[$account]}" \
            -H 'content-type: application/json' \
            --data-binary @- "${BASE_URL%/}${path}"
      )"
    fi
    calls=$((calls + 1))
    if [[ "$actual" != "$expected" ]]; then
      printf 'FAIL %s / %s: expected HTTP %s, received %s\n' \
        "$rule" "$account" "$expected" "$actual" >&2
      exit 1
    fi
  done
done < <(
  awk -F '|' '
    function trim(value) {
      sub(/^[[:space:]]+/, "", value)
      sub(/[[:space:]]+$/, "", value)
      return value
    }
    /^\|/ && NF >= 9 && trim($2) != "Rule" && trim($2) !~ /^[-:]+$/ {
      printf "%s\t%s\t%s\t%s\t%s\t%s\t%s\t%s\n", trim($2), trim($3), trim($4), trim($5), trim($6), trim($7), trim($8), trim($9)
    }
  ' "$RULES_FILE"
)

if [[ "$rules" -ne 6 || "$calls" -ne 24 ]]; then
  printf 'Expected six rules and 24 requests, parsed %s rules and made %s requests.\n' \
    "$rules" "$calls" >&2
  exit 1
fi

printf 'Authorization matrix passed: %s rules, %s requests.\n' "$rules" "$calls"
