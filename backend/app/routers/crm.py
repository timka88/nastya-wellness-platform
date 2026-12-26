import csv
import io
import random
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import BackupLog, Client, ForwardedNote, Lesson, LessonProgress, utcnow
from ..schemas import ClientCreateRequest, NoteCreateRequest
from ..security import require_admin, resolve_client_role

router = APIRouter(prefix="/api/crm", tags=["crm"], dependencies=[Depends(require_admin)])

STATUS_LABELS = {
    "active": "Активный доступ",
    "offline": "Офлайн-запись",
    "attention": "Нужен контакт",
}


class RoleUpdateRequest(BaseModel):
    role: str


def serialize_client(c: Client, total_lessons: int, db: Session) -> dict:
    done = (
        db.query(LessonProgress)
        .filter(LessonProgress.client_id == c.id, LessonProgress.completed.is_(True))
        .count()
    )
    return {
        "id": c.id,
        "name": c.name,
        "telegram": c.telegram,
        "role": resolve_client_role(c),
        "status": c.status,
        "statusLabel": STATUS_LABELS.get(c.status, c.status),
        "consent152": c.consent_152fz,
        "botCode": c.bot_code,
        "format": c.format,
        "totalPaid": c.total_paid,
        "lastEnergy": c.last_energy,
        "lessonsDone": f"{done} / {total_lessons}",
        "bookings": [b.title for b in sorted(c.bookings, key=lambda x: x.created_at, reverse=True)],
        "checkins": [
            {
                "id": ch.id,
                "date": ch.created_at.strftime("%d.%m %H:%M"),
                "energy": ch.energy,
                "body": ch.body_state,
                "note": ch.note,
            }
            for ch in sorted(c.checkins, key=lambda x: x.created_at, reverse=True)
        ],
        "forwardedNotes": [
            {"id": n.id, "date": n.created_at.strftime("%d.%m"), "text": n.text}
            for n in sorted(c.forwarded_notes, key=lambda x: x.created_at, reverse=True)
        ],
    }


@router.get("/clients")
def list_clients(q: str = "", status: str = "all", db: Session = Depends(get_db)):
    total_lessons = db.query(Lesson).count() or 4
    clients = db.query(Client).order_by(Client.created_at.desc()).all()
    items = [serialize_client(c, total_lessons, db) for c in clients]
    if status != "all":
        items = [c for c in items if c["status"] == status]
    if q.strip():
        needle = q.strip().lower()
        items = [
            c
            for c in items
            if needle in c["name"].lower()
            or needle in c["telegram"].lower()
            or needle in c["format"].lower()
        ]
    return items


@router.post("/clients")
def create_client(payload: ClientCreateRequest, db: Session = Depends(get_db)):
    tg = payload.telegram.strip()
    if not tg.startswith("@"):
        tg = f"@{tg}"
    if db.query(Client).filter(Client.telegram == tg).first():
        raise HTTPException(status_code=409, detail="Клиент с таким Telegram уже есть в базе")

    c = Client(
        name=payload.name.strip(),
        telegram=tg,
        role="client",
        status="offline" if payload.format == "Офлайн-группа" else "active",
        format=payload.format,
        consent_152fz=True,
        consent_at=utcnow(),
        bot_code=str(random.randint(100000, 999999)),
    )
    db.add(c)
    db.commit()
    db.refresh(c)
    total_lessons = db.query(Lesson).count() or 4
    return serialize_client(c, total_lessons, db)


@router.post("/clients/{client_id}/role")
def update_client_role(client_id: int, payload: RoleUpdateRequest, db: Session = Depends(get_db)):
    if payload.role not in ("admin", "client"):
        raise HTTPException(status_code=400, detail="Роль должна быть admin или client")
    c = db.query(Client).filter(Client.id == client_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Клиент не найден")
    c.role = payload.role
    db.commit()
    return {"client_id": c.id, "role": resolve_client_role(c)}


@router.post("/clients/{client_id}/regenerate-code")
def regenerate_code(client_id: int, db: Session = Depends(get_db)):
    c = db.query(Client).filter(Client.id == client_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Клиент не найден")
    c.bot_code = str(random.randint(100000, 999999))
    db.commit()
    return {"client_id": c.id, "botCode": c.bot_code}


@router.post("/clients/{client_id}/notes")
def add_forwarded_note(client_id: int, payload: NoteCreateRequest, db: Session = Depends(get_db)):
    c = db.query(Client).filter(Client.id == client_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Клиент не найден")
    note = ForwardedNote(client_id=c.id, text=payload.text.strip())
    db.add(note)
    db.commit()
    return {"id": note.id, "text": note.text}


@router.get("/clients/export.csv")
def export_csv(db: Session = Depends(get_db)):
    total_lessons = db.query(Lesson).count() or 4
    clients = [serialize_client(c, total_lessons, db) for c in db.query(Client).all()]
    buf = io.StringIO()
    buf.write("\ufeff")
    writer = csv.writer(buf)
    writer.writerow(["Имя", "Telegram", "Роль", "Статус", "Формат", "152-ФЗ", "Уроки", "Энергия", "Оплаты (₽)"])
    for c in clients:
        writer.writerow([
            c["name"], c["telegram"], "Админ" if c["role"] == "admin" else "Клиент", c["statusLabel"], c["format"],
            "Да" if c["consent152"] else "Нет", c["lessonsDone"], f'{c["lastEnergy"]}/5', c["totalPaid"],
        ])
    buf.seek(0)
    return StreamingResponse(
        iter([buf.getvalue()]),
        media_type="text/csv; charset=utf-8",
        headers={"Content-Disposition": 'attachment; filename="nastya-crm-clients.csv"'},
    )


@router.get("/backups")
def get_backups(db: Session = Depends(get_db)):
    logs = db.query(BackupLog).order_by(BackupLog.created_at.desc()).limit(10).all()
    return [
        {
            "id": b.id,
            "target": b.target,
            "status": b.status,
            "checksum": b.checksum,
            "createdAt": b.created_at.isoformat(),
        }
        for b in logs
    ]
