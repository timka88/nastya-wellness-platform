from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Booking, Checkin, Client, Lesson, LessonProgress
from ..schemas import CheckinCreateRequest
from ..security import resolve_client_role
from ..telegram_notify import send_telegram_message

router = APIRouter(prefix="/api/cabinet", tags=["cabinet"])


@router.get("/{client_id}")
def get_cabinet(client_id: int, db: Session = Depends(get_db)):
    client = db.query(Client).filter(Client.id == client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Клиент не найден")

    lessons = db.query(Lesson).order_by(Lesson.sort_order).all()
    progress_map = {
        p.lesson_id: p.completed
        for p in db.query(LessonProgress).filter(LessonProgress.client_id == client_id).all()
    }
    bookings = (
        db.query(Booking)
        .filter(Booking.client_id == client_id)
        .order_by(Booking.created_at.desc())
        .all()
    )
    checkins = (
        db.query(Checkin)
        .filter(Checkin.client_id == client_id)
        .order_by(Checkin.created_at.desc())
        .limit(10)
        .all()
    )

    return {
        "client": {
            "id": client.id,
            "name": client.name,
            "telegram": client.telegram,
            "role": resolve_client_role(client),
            "telegramLinked": bool(client.telegram_user_id),
        },
        "lessons": [
            {
                "id": l.id,
                "title": l.title,
                "duration": l.duration_label,
                "durationSec": l.duration_sec,
                "desc": l.description,
                "youtubeId": l.youtube_id,
                "completed": progress_map.get(l.id, False),
            }
            for l in lessons
        ],
        "bookings": [
            {"id": b.id, "title": b.title, "meta": b.meta, "amount": b.amount, "kind": b.kind}
            for b in bookings
        ],
        "checkins": [
            {
                "id": ch.id,
                "date": ch.created_at.strftime("%d.%m %H:%M"),
                "energy": ch.energy,
                "body": ch.body_state,
                "note": ch.note,
            }
            for ch in checkins
        ],
    }


@router.post("/{client_id}/lessons/{lesson_id}/toggle")
def toggle_lesson(client_id: int, lesson_id: str, db: Session = Depends(get_db)):
    prog = (
        db.query(LessonProgress)
        .filter(LessonProgress.client_id == client_id, LessonProgress.lesson_id == lesson_id)
        .first()
    )
    if not prog:
        prog = LessonProgress(client_id=client_id, lesson_id=lesson_id, completed=True)
        db.add(prog)
    else:
        prog.completed = not prog.completed
    db.commit()
    return {"lesson_id": lesson_id, "completed": prog.completed}


@router.post("/checkins")
def create_checkin(payload: CheckinCreateRequest, db: Session = Depends(get_db)):
    client = db.query(Client).filter(Client.id == payload.client_id).first()
    if not client:
        raise HTTPException(status_code=404, detail="Клиент не найден")

    checkin = Checkin(
        client_id=client.id,
        energy=payload.energy,
        body_state=payload.body_state,
        note=payload.note.strip(),
    )
    client.last_energy = payload.energy
    if payload.energy <= 2:
        client.status = "attention"
    db.add(checkin)
    db.commit()

    # Если чек-ин пришёл с сайта, дублируем короткое подтверждение в Telegram
    if payload.body_state != "Отправлено через Telegram-бот":
        send_telegram_message(
            client.telegram_user_id,
            f"<b>Чек-ин с сайта сохранён</b>\nЭнергия: {payload.energy}/5\nСостояние: {payload.body_state}"
            + (f"\nЗаметка: {payload.note.strip()}" if payload.note.strip() else ""),
        )

    return {"status": "saved", "checkin_id": checkin.id}
