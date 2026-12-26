import random
import secrets
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..config import settings
from ..database import get_db
from ..models import AuthSession, Client, utcnow
from ..schemas import AuthVerifyRequest, BotCodeRequest
from ..security import issue_session_token, resolve_client_role
from ..telegram_notify import get_bot_username

router = APIRouter(prefix="/api/auth", tags=["auth"])


def _upsert_telegram_client(
    db: Session,
    telegram: str,
    name: str,
    telegram_user_id: int | None,
) -> Client:
    tg = telegram.strip()
    if not tg.startswith("@"):
        tg = f"@{tg}"

    client = None
    if telegram_user_id:
        client = db.query(Client).filter(Client.telegram_user_id == telegram_user_id).first()
    if not client:
        client = db.query(Client).filter(Client.telegram.ilike(tg)).first()

    code = str(random.randint(100000, 999999))
    is_admin = settings.is_admin_identity(telegram_user_id, tg)

    if not client:
        client = Client(
            name=name.strip() or "Клиент",
            telegram=tg,
            telegram_user_id=telegram_user_id,
            role="admin" if is_admin else "client",
            status="active",
            consent_152fz=True,
            consent_at=utcnow(),
            bot_code=code,
        )
        db.add(client)
        db.flush()
    else:
        client.consent_152fz = True
        client.consent_at = utcnow()
        client.bot_code = code
        if is_admin:
            client.role = "admin"
        if name.strip() and client.name in ("Клиент", "Новый участник", ""):
            client.name = name.strip()
        if telegram_user_id:
            client.telegram_user_id = telegram_user_id
        if tg and not tg.startswith("@tg_"):
            client.telegram = tg

    return client


@router.post("/request-code")
def request_bot_code(payload: BotCodeRequest, db: Session = Depends(get_db)):
    if not payload.consent_152fz:
        raise HTTPException(status_code=400, detail="Без согласия 152-ФЗ код не выдаётся")

    client = _upsert_telegram_client(
        db=db,
        telegram=payload.telegram,
        name=payload.name,
        telegram_user_id=payload.telegram_user_id,
    )
    db.commit()
    return {"client_id": client.id, "telegram": client.telegram, "code": client.bot_code}


@router.post("/verify")
def verify_bot_code(payload: AuthVerifyRequest, db: Session = Depends(get_db)):
    if not payload.consent_152fz:
        raise HTTPException(status_code=400, detail="Подтвердите согласие на обработку данных по 152-ФЗ")

    client = db.query(Client).filter(Client.bot_code == payload.code.strip()).first()
    if not client:
        raise HTTPException(status_code=401, detail="Неверный или устаревший код доступа")

    session_token = issue_session_token(client, db)
    role = resolve_client_role(client)

    return {
        "authenticated": True,
        "session_token": session_token,
        "client": {
            "id": client.id,
            "name": client.name,
            "telegram": client.telegram,
            "role": role,
            "consent_152fz": client.consent_152fz,
        },
    }


@router.post("/telegram-session")
def create_telegram_login_session(db: Session = Depends(get_db)):
    token = secrets.token_urlsafe(16)
    session = AuthSession(token=token, status="pending")
    db.add(session)
    db.commit()
    return {
        "token": token,
        "bot_username": get_bot_username(),
    }


@router.post("/telegram-session/{token}/confirm")
def confirm_telegram_login_session(token: str, payload: BotCodeRequest, db: Session = Depends(get_db)):
    session = db.query(AuthSession).filter(AuthSession.token == token).first()
    if not session:
        raise HTTPException(status_code=404, detail="Сессия входа не найдена или устарела")

    client = _upsert_telegram_client(
        db=db,
        telegram=payload.telegram,
        name=payload.name,
        telegram_user_id=payload.telegram_user_id,
    )
    session.status = "confirmed"
    session.client_id = client.id
    db.commit()
    return {
        "status": "confirmed",
        "client_id": client.id,
        "name": client.name,
        "role": resolve_client_role(client),
    }


@router.get("/telegram-session/{token}")
def get_telegram_login_session(token: str, db: Session = Depends(get_db)):
    session = db.query(AuthSession).filter(AuthSession.token == token).first()
    if not session:
        raise HTTPException(status_code=404, detail="Сессия входа не найдена")

    if session.status != "confirmed" or not session.client_id:
        return {"status": "pending"}

    client = db.query(Client).filter(Client.id == session.client_id).first()
    if not client:
        return {"status": "pending"}

    session_token = issue_session_token(client, db)
    role = resolve_client_role(client)

    return {
        "status": "confirmed",
        "session_token": session_token,
        "client": {
            "id": client.id,
            "name": client.name,
            "telegram": client.telegram,
            "role": role,
            "consent_152fz": client.consent_152fz,
        },
    }
