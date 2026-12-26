#!/usr/bin/env bash
set -euo pipefail

echo "Останавливаю локальные серверы wellness-платформы (порты 8000 и 5173)..."
for PORT in 8000 5173; do
  PIDS=$(lsof -ti tcp:$PORT 2>/dev/null || true)
  if [[ -n "$PIDS" ]]; then
    kill -9 $PIDS 2>/dev/null || true
    echo "Порт $PORT освобождён."
  else
    echo "Порт $PORT уже свободен."
  fi
done
