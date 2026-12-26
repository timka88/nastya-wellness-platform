import json
import logging
import os
import urllib.request
from .config import settings

logger = logging.getLogger(__name__)
TG_HOST = "api.telegram.org"
_cached_bot_username: str | None = None


def get_bot_username() -> str:
    """Автоматически определяет username бота через Telegram getMe API или .env."""
    global _cached_bot_username
    if _cached_bot_username:
        return _cached_bot_username

    env_name = os.getenv("VITE_TELEGRAM_BOT_USERNAME", "").strip().lstrip("@")
    token = (settings.telegram_bot_token or "").strip()
    if token:
        endpoint = f"https://{TG_HOST}/bot{token}/getMe"
        try:
            with urllib.request.urlopen(endpoint, timeout=5) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                username = data.get("result", {}).get("username")
                if username:
                    _cached_bot_username = username
                    return username
        except Exception as exc:
            logger.warning("Telegram getMe failed: %s", exc)

    return env_name or "nastya_wellness_bot"


def send_telegram_message(chat_id: int | None, text: str) -> bool:
    """Отправляет уведомление пользователю через Telegram Bot API, если задан токен и chat_id."""
    token = (settings.telegram_bot_token or "").strip()
    if not token or not chat_id:
        return False

    endpoint = f"https://{TG_HOST}/bot{token}/sendMessage"
    payload = json.dumps({"chat_id": chat_id, "text": text, "parse_mode": "HTML"}).encode("utf-8")
    req = urllib.request.Request(
        endpoint,
        data=payload,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=6) as resp:
            return resp.status == 200
    except Exception as exc:
        logger.warning("Telegram notify failed for chat_id=%s: %s", chat_id, exc)
        return False
