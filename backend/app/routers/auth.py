import random
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Client, utcnow
from ..schemas import AuthVerifyRequest, BotCodeRequest

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/request-code")
def request_bot_code(payload: BotCodeRequest, db: Session = Depends(get_db)):
    if not payload.consent_152fz:
        raise HTTPException(status_code=400, detail="Без согласия 152-ФЗ код не выдаётся")

    tg = payload.telegram.strip()
    if not tg.startswith("@"):
        tg = f"@{tg}"

    code = str(random.randint(100000, 999999))
    client = db.query(Client).filter(Client.telegram == tg).first()
    if not client:
        client = Client(
            name=payload.name.strip() or "Клиент",
            telegram=tg,
            telegram_user_id=payload.telegram_user_id,
            status="active",
            consent_152fz=True,
            consent_at=utcnow(),
            bot_code=code,
        )
        db.add(client)
    else:
        client.consent_152fz = True
        client.consent_at = utcnow()
        client.bot_code = code
        if payload.telegram_user_id:
            client.telegram_user_id = payload.telegram_user_id

    db.commit()
    return {"client_id": client.id, "telegram": client.telegram, "code": code}


@router.post("/verify")
def verify_bot_code(payload: AuthVerifyRequest, db: Session = Depends(get_db)):
    if not payload.consent_152fz:
        raise HTTPException(status_code=400, detail="Подтвердите согласие на обработку данных по 152-ФЗ")

    client = db.query(Client).filter(Client.bot_code == payload.code.strip()).first()
    if not client:
        raise HTTPException(status_code=401, detail="Неверный или устаревший код доступа")

    return {
        "authenticated": True,
        "client": {
            "id": client.id,
            "name": client.name,
            "telegram": client.telegram,
            "consent_152fz": client.consent_152fz,
        },
    }
