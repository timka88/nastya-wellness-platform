# Wellness-платформа Насти (Full-Stack MVP)

Полный стек проекта: публичный сайт, закрытый кабинет с видеоуроками (YouTube Unlisted), CRM для Насти, отдельный клиентский Telegram-бот (с 152-ФЗ, без чтения личных чатов) и скрипт шифрованных резервных копий 3-2-1.

## Структура репозитория

- `frontend/` — React 18 + Vite + TypeScript + Tailwind CSS (дизайн-система описана в `DESIGN.md`).
- `backend/` — FastAPI + SQLAlchemy (SQLite для быстрого старта MVP, готово к переключению на PostgreSQL).
- `bot/` — клиентский Telegram-бот на `aiogram 3` (согласие 152-ФЗ, выдача 6-значных кодов, быстрые чек-ины и команда `/note` для ручных заметок админа).
- `scripts/backup_321.sh` — ночной шифрованный бэкап (хостинг + S3 + холодный архив).
- `PHOTO_BRIEF.md` — ТЗ на фотосъёмку и точные имена файлов в `frontend/public/images/`.

## Быстрый запуск локально

### 1. Бэкенд (FastAPI)
```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```
Документация API (Swagger): `http://localhost:8000/docs`.

### 2. Фронтенд (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
Открывается на `http://localhost:5173`. Без запущенного бэкенда работает в автономном демо-режиме на `localStorage`; при указании `VITE_API_BASE_URL=http://localhost:8000` подключается к FastAPI.

### 3. Клиентский Telegram-бот
```bash
cp .env.example .env
# Укажи TELEGRAM_BOT_TOKEN в .env
cd bot
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python bot.py
```

### Или всё вместе через Docker Compose
```bash
cp .env.example .env
docker compose up --build
```
