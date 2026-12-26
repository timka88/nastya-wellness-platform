import secrets
from fastapi import Depends, Header, HTTPException
from sqlalchemy.orm import Session
from .config import settings
from .database import get_db
from .models import Client


def resolve_client_role(client: Client) -> str:
    if client.role == "admin" or settings.is_admin_identity(client.telegram_user_id, client.telegram):
        return "admin"
    return "client"


def issue_session_token(client: Client, db: Session) -> str:
    resolved = resolve_client_role(client)
    changed = False
    if client.role != resolved:
        client.role = resolved
        changed = True
    if not client.api_token:
        client.api_token = secrets.token_urlsafe(32)
        changed = True
    if changed:
        db.commit()
        db.refresh(client)
    return client.api_token


def require_admin(
    authorization: str | None = Header(default=None),
    x_admin_key: str | None = Header(default=None),
    db: Session = Depends(get_db),
) -> Client | None:
    if x_admin_key and settings.admin_api_key and x_admin_key == settings.admin_api_key:
        return None

    if authorization and authorization.lower().startswith("bearer "):
        token = authorization[7:].strip()
        if token:
            client = db.query(Client).filter(Client.api_token == token).first()
            if client and resolve_client_role(client) == "admin":
                return client

    raise HTTPException(
        status_code=403,
        detail="Доступ к CRM разрешён только администраторам (Настя и соавтор).",
    )
