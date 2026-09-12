#!/usr/bin/env bash
# One command from a cold laptop to a running demo.
#
#   ./demo.sh            seed the database, start the API on :8000 and the app on :5173
#   ./demo.sh --reset    drop the database first (back to the worked example, one snapshot)
#
# Ctrl-C stops all three processes.
set -euo pipefail
cd "$(dirname "$0")"

PY=.venv/bin/python
[ -x "$PY" ] || { echo "no .venv — run: python -m venv .venv && .venv/bin/pip install -r engine/requirements.txt -r backend/requirements.txt"; exit 1; }
[ -d app/node_modules ] || (cd app && npm install)

$PY -m backend.seed ${1:-}

$PY -m uvicorn backend.main:app --host 127.0.0.1 --port 8000 --workers 1 &
API=$!

$PY -m backend.replay --every 8 &
REPLAY=$!

trap 'kill $API $REPLAY 2>/dev/null' EXIT

for _ in $(seq 1 40); do
  curl -sf http://127.0.0.1:8000/api/v1/health >/dev/null 2>&1 && break
  sleep 0.25
done
echo
echo "  API     http://127.0.0.1:8000/api/v1/health"
echo "  App     http://localhost:5173"
echo "  Replay  running every 8 s — Trend chart grows automatically"
echo

cd app && npm run dev
