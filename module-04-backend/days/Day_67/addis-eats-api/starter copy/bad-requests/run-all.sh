#!/usr/bin/env bash
set -euo pipefail

base_url="${1:-http://localhost:3000}"
node -e '
const url = new URL(process.argv[1]);
if (
  !["http:", "https:"].includes(url.protocol) ||
  !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname.toLowerCase())
) {
  process.exit(1);
}
' "$base_url" || {
  printf '%s\n' 'The base URL must use HTTP(S) with a localhost or loopback host.' >&2
  exit 2
}
script_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
expected_file="$(dirname "$script_dir")/expected.md"
failed=0

while IFS=: read -r expected_name expected_status; do
  expected_name="${expected_name//[[:space:]]/}"
  expected_status="${expected_status//[[:space:]]/}"
  [[ -n "$expected_name" ]] || continue
  body_file="$script_dir/$expected_name.json"
  response_file="$(mktemp)"
  status="$(curl --silent --show-error --output "$response_file" --write-out '%{http_code}' \
    --header 'Content-Type: application/json' --data-binary "@$body_file" \
    "$base_url/api/v1/orders")"
  message="$(node -e 'let s="";process.stdin.on("data",d=>s+=d);process.stdin.on("end",()=>{try{const b=JSON.parse(s);console.log(Array.isArray(b.message)?b.message.join("; "):b.message??"")}catch{console.log("")}})' < "$response_file")"
  printf '%s: %s | %s\n' "$expected_name" "$status" "$message"
  if [[ "$status" != "$expected_status" ]]; then
    failed=1
  fi
  rm -f "$response_file"
done < "$expected_file"

exit "$failed"
