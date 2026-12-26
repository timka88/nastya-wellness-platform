import asyncio
import logging
import os
import httpx
from aiogram import Bot, Dispatcher, F
from aiogram.filters import Command, CommandObject, CommandStart
from aiogram.types import CallbackQuery, InlineKeyboardButton, InlineKeyboardMarkup, Message
from dotenv import load_dotenv

load_dotenv("../.env")
load_dotenv()
logging.basicConfig(level=logging.INFO)

BOT_TOKEN = os.getenv("TELEGRAM_BOT_TOKEN", "").strip()
API_HOST = os.getenv("BACKEND_API_HOST", "127.0.0.1")
API_PORT = os.getenv("BACKEND_API_PORT", "8000")
API_BASE_URL = os.getenv("BACKEND_API_URL", f"http://{API_HOST}:{API_PORT}").rstrip("/")
ADMIN_TELEGRAM_ID = int(os.getenv("ADMIN_TELEGRAM_ID", "0") or "0")

dp = Dispatcher()


def main_keyboard() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [InlineKeyboardButton(text="Мой кабинет (прогресс и записи)", callback_data="my_cabinet")],
            [InlineKeyboardButton(text="Отправить чек-ин (энергия 1–5)", callback_data="start_checkin")],
            [InlineKeyboardButton(text="Получить 6-значный код входа", callback_data="consent_and_code")],
            [InlineKeyboardButton(text="Памятка на интенсив 24 января", callback_data="event_info")],
        ]
    )


def energy_keyboard() -> InlineKeyboardMarkup:
    return InlineKeyboardMarkup(
        inline_keyboard=[
            [
                InlineKeyboardButton(text=str(i), callback_data=f"energy:{i}")
                for i in range(1, 6)
            ]
        ]
    )


def _user_payload(user) -> dict:
    handle = f"@{user.username}" if user.username else f"@tg_{user.id}"
    return {
        "telegram": handle,
        "name": user.full_name or "Клиент",
        "telegram_user_id": user.id,
        "consent_152fz": True,
    }


async def sync_telegram_user(user) -> dict | None:
    try:
        async with httpx.AsyncClient(timeout=8.0) as client:
            resp = await client.post(f"{API_BASE_URL}/api/auth/request-code", json=_user_payload(user))
            resp.raise_for_status()
            return resp.json()
    except Exception as exc:
        logging.warning("Backend sync failed: %s", exc)
        return None


@dp.message(CommandStart())
async def cmd_start(message: Message, command: CommandObject) -> None:
    args = (command.args or "").strip()

    # 1. Вход в ЛК на сайте в 1 клик через deep-link (?start=login_<token>)
    if args.startswith("login_"):
        token = args.removeprefix("login_")
        try:
            async with httpx.AsyncClient(timeout=8.0) as client:
                resp = await client.post(
                    f"{API_BASE_URL}/api/auth/telegram-session/{token}/confirm",
                    json=_user_payload(message.from_user),
                )
                if resp.status_code == 200:
                    await message.answer(
                        "Вход в личный кабинет подтверждён!\n\n"
                        "Вернитесь на вкладку сайта — кабинет уже открыт и синхронизирован с этим ботом.",
                        reply_markup=main_keyboard(),
                    )
                    return
        except Exception as exc:
            logging.warning("Telegram login confirm failed: %s", exc)

    # 2. Обычный /start — привязка Telegram ID к профилю в SQLite
    await sync_telegram_user(message.from_user)
    await message.answer(
        "Привет! Это клиентский бот проекта «Настя и соавтор».\n\n"
        "Ваш Telegram синхронизирован с личным кабинетом на сайте: все записи, прогресс уроков и чек-ины обновляются в обе стороны.",
        reply_markup=main_keyboard(),
    )


@dp.callback_query(F.data == "my_cabinet")
async def handle_my_cabinet(callback: CallbackQuery) -> None:
    data = await sync_telegram_user(callback.from_user)
    if not data:
        await callback.message.answer("Сервер сейчас недоступен.")
        await callback.answer()
        return

    async with httpx.AsyncClient(timeout=8.0) as client:
        resp = await client.get(f"{API_BASE_URL}/api/cabinet/{data['client_id']}")
        resp.raise_for_status()
        cab = resp.json()

    lessons = cab.get("lessons", [])
    done = sum(1 for l in lessons if l.get("completed"))
    bookings = cab.get("bookings", [])
    checkins = cab.get("checkins", [])

    lines = [
        f"<b>Личный кабинет: {cab['client']['name']}</b>",
        f"Пройдено уроков: {done} из {len(lessons)}",
    ]
    if bookings:
        lines.append("\n<b>Активные записи и доступы:</b>")
        for b in bookings[:5]:
            lines.append(f"• {b['title']} ({b['meta']})")
    else:
        lines.append("\nЗаписей пока нет.")

    if checkins:
        last = checkins[0]
        lines.append(f"\n<b>Последний чек-ин ({last['date']}):</b> энергия {last['energy']}/5 — {last['body']}")

    await callback.message.answer("\n".join(lines), parse_mode="HTML")
    await callback.answer()


@dp.callback_query(F.data == "consent_and_code")
async def handle_consent_and_code(callback: CallbackQuery) -> None:
    data = await sync_telegram_user(callback.from_user)
    if not data:
        await callback.message.answer("Не удалось связаться с сервером платформы.")
        await callback.answer()
        return

    await callback.message.answer(
        f"Согласие 152-ФЗ зафиксировано.\n"
        f"Ваш 6-значный код для входа в личный кабинет: `{data['code']}`",
        parse_mode="Markdown",
    )
    await callback.answer("Код сформирован")


@dp.callback_query(F.data == "start_checkin")
async def handle_start_checkin(callback: CallbackQuery) -> None:
    await callback.message.answer(
        "Оцените уровень энергии после практики (от 1 до 5):",
        reply_markup=energy_keyboard(),
    )
    await callback.answer()


@dp.callback_query(F.data.startswith("energy:"))
async def handle_energy_pick(callback: CallbackQuery) -> None:
    energy = int(callback.data.split(":")[1])
    data = await sync_telegram_user(callback.from_user)
    if not data:
        await callback.message.answer("Сервер сейчас недоступен.")
        await callback.answer()
        return

    async with httpx.AsyncClient(timeout=10.0) as client:
        await client.post(
            f"{API_BASE_URL}/api/cabinet/checkins",
            json={
                "client_id": data["client_id"],
                "energy": energy,
                "body_state": "Отправлено через Telegram-бот",
                "note": f"Быстрый чек-ин из бота (энергия {energy}/5)",
            },
        )

    await callback.message.answer(
        f"Чек-ин (энергия {energy}/5) сохранён — он автоматически появится в личном кабинете на сайте и в CRM."
    )
    await callback.answer("Сохранено")


@dp.callback_query(F.data == "event_info")
async def handle_event_info(callback: CallbackQuery) -> None:
    await callback.message.answer(
        "Офлайн-интенсив «Январский перезапуск»\n"
        "24 января 2027, 11:00–14:00, зал на Покровке.\n"
        "С собой: удобная свободная форма и носки. Коврики, блоки и чай будут в зале."
    )
    await callback.answer()


@dp.message(Command("note"))
async def handle_admin_manual_note(message: Message) -> None:
    if ADMIN_TELEGRAM_ID and message.from_user.id != ADMIN_TELEGRAM_ID:
        await message.answer("Команда доступна только администратору проекта.")
        return

    parts = (message.text or "").split(maxsplit=2)
    if len(parts) < 3:
        await message.answer("Использование: /note <client_id> <текст заметки>")
        return

    client_id = int(parts[1])
    text = parts[2]
    async with httpx.AsyncClient(timeout=10.0) as client:
        resp = await client.post(
            f"{API_BASE_URL}/api/crm/clients/{client_id}/notes",
            json={"text": text},
        )
        if resp.status_code == 200:
            await message.answer("Заметка сохранена в CRM.")
        else:
            await message.answer(f"Не удалось сохранить заметку: {resp.text}")


async def main() -> None:
    if not BOT_TOKEN:
        raise RuntimeError("Укажи TELEGRAM_BOT_TOKEN в .env перед запуском бота.")
    bot = Bot(token=BOT_TOKEN)
    await dp.start_polling(bot)


if __name__ == "__main__":
    asyncio.run(main())
