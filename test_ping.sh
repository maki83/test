#!/usr/bin/env bash
set -euo pipefail

PORT="3001"
export PORT

node server.js &
SERVER_PID=$!

cleanup() {
  if kill -0 "$SERVER_PID" 2>/dev/null; then
    kill "$SERVER_PID" || true
  fi
}
trap cleanup EXIT

# Wait for server to be ready (up to ~5 seconds)
for i in {1..10}; do
  if curl -s "http://localhost:${PORT}/ping" >/dev/null 2>&1; then
    break
  fi
  sleep 0.5
  if [ "$i" -eq 10 ]; then
    echo "Server did not start in time" >&2
    exit 1
  fi
done

response=$(curl -s -w "\n%{http_code}" "http://localhost:${PORT}/ping")
body=$(printf '%s' "$response" | sed '$d')
status=$(printf '%s' "$response" | tail -n1)

if [ "$status" -ne 200 ]; then
  echo "Expected status 200, got $status" >&2
  exit 1
fi

pong=$(printf '%s' "$body" | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{try{const o=JSON.parse(d);console.log(o.pong===true?"true":"false");}catch(e){console.log("false");}})')

if [ "$pong" != "true" ]; then
  echo "Expected pong true in JSON body, got: $body" >&2
  exit 1
fi

echo "test_ping.sh: OK"