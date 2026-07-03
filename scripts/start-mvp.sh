#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export JAVA_HOME="${JAVA_HOME:-/opt/homebrew/opt/openjdk@21}"
export PATH="$JAVA_HOME/bin:$PATH"

cleanup() {
  kill "${SERVER_PID:-}" "${WEB_PID:-}" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

cd "$ROOT/server"
mvn -q spring-boot:run &
SERVER_PID=$!

cd "$ROOT"
npm run dev &
WEB_PID=$!

echo "MVP 启动中：患者端/管理端 http://localhost:5173，API http://localhost:8080"
wait "$SERVER_PID" "$WEB_PID"
