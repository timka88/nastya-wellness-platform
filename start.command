#!/usr/bin/env bash
set -euo pipefail

# Автозапуск full-stack проекта Насти (FastAPI + React/Vite + опционально Telegram-бот)
export PATH="/opt/homebrew/bin:/usr/local/bin:$PATH"
DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$DIR"

HOST="127.0.0.1"
API_PORT="8000"
WEB_PORT="5173"
API_ADDR="http://${HOST}:${API_PORT}"
WEB_ADDR="http://${HOST}:${WEB_PORT}"

echo "=== Запуск wellness-платформы Насти ==="
echo "Папка проекта: $DIR"

# 1. Освобождаем порты от прошлых запусков
for PORT in "$API_PORT" "$WEB_PORT"; do
  PIDS=$(lsof -ti tcp:"$PORT" 2>/dev/null || true)
  if [[ -n "$PIDS" ]]; then
    echo "Останавливаю прошлый процесс на порту $PORT..."
    kill -9 $PIDS 2>/dev/null || true
  fi
done

# 2. Подготовка .env
if [[ ! -f "$DIR/.env" && -f "$DIR/.env.example" ]]; then
  cp "$DIR/.env.example" "$DIR/.env"
fi

# 3. Подготовка и запуск бэкенда (FastAPI)
echo "[1/2] Проверяю окружение бэкенда (FastAPI)..."
if [[ ! -d "$DIR/backend/.venv" ]]; then
  python3 -m venv "$DIR/backend/.venv"
fi
"$DIR/backend/.venv/bin/pip" install -q -r "$DIR/backend/requirements.txt"

(
  cd "$DIR/backend"
  exec "$DIR/backend/.venv/bin/uvicorn" app.main:app --reload --reload-dir app --host "$HOST" --port "$API_PORT"
) &
BACKEND_PID=$!

# 4. Подготовка и запуск фронтенда (React + Vite)
echo "[2/2] Проверяю зависимости фронтенда (Vite)..."
if [[ ! -d "$DIR/frontend/node_modules" ]]; then
  (cd "$DIR/frontend" && npm install)
fi

(
  cd "$DIR/frontend"
  VITE_API_BASE_URL="$API_ADDR" exec npm run dev -- --port "$WEB_PORT" --host "$HOST"
) &
FRONTEND_PID=$!

# 5. Опциональный запуск Telegram-бота (если указан TELEGRAM_BOT_TOKEN в .env)
BOT_PID=""
BOT_TOKEN=$(grep -E '^TELEGRAM_BOT_TOKEN=' "$DIR/.env" 2>/dev/null | cut -d'=' -f2- | tr -d '[:space:]' || true)
if [[ -n "$BOT_TOKEN" ]]; then
  echo "[+] Найден TELEGRAM_BOT_TOKEN — запускаю клиентского бота..."
  if [[ ! -d "$DIR/bot/.venv" ]]; then
    python3 -m venv "$DIR/bot/.venv"
  fi
  "$DIR/bot/.venv/bin/pip" install -q -r "$DIR/bot/requirements.txt"
  (
    cd "$DIR/bot"
    BACKEND_API_URL="$API_ADDR" exec "$DIR/bot/.venv/bin/python" bot.py
  ) &
  BOT_PID=$!
else
  echo "[i] Telegram-бот не запущен (заполни TELEGRAM_BOT_TOKEN в .env, чтобы включить его)."
fi

cleanup() {
  echo ""
  echo "Останавливаю серверы..."
  kill "$BACKEND_PID" "$FRONTEND_PID" 2>/dev/null || true
  if [[ -n "$BOT_PID" ]]; then
    kill "$BOT_PID" 2>/dev/null || true
  fi
  exit 0
}
trap cleanup INT TERM EXIT

sleep 2
echo ""
echo "Готово!"
echo "  Фронтенд:    $WEB_ADDR"
echo "  API Swagger: ${API_ADDR}/docs"
echo "Нажми Ctrl+C в этом окне, чтобы остановить проект."
open "$WEB_ADDR" 2>/dev/null || true

wait
