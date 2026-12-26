import random
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from ..database import get_db
from ..models import Booking, Client, ScheduleSlot, utcnow
from ..schemas import BookingCreateRequest, SelfEmployedPaymentRequest
from ..telegram_notify import send_telegram_message

router = APIRouter(prefix="/api", tags=["public"])


def normalize_tg(handle: str) -> str:
    h = handle.strip()
    return h if h.startswith("@") else f"@{h}"


@router.get("/schedule")
def list_schedule(db: Session = Depends(get_db)):
    slots = db.query(ScheduleSlot).all()
    return [
        {
            "id": s.id,
            "date": s.date_label,
            "time": s.time_label,
            "title": s.title,
            "place": s.place,
            "type": s.slot_type,
            "typeLabel": s.type_label,
            "price": s.price,
            "seatsLeft": s.seats_left,
            "seatsTotal": s.seats_total,
        }
        for s in slots
    ]


@router.post("/bookings")
def create_booking(payload: BookingCreateRequest, db: Session = Depends(get_db)):
    if not payload.consent_152fz:
        raise HTTPException(status_code=400, detail="Требуется согласие на обработку данных по 152-ФЗ")

    slot = db.query(ScheduleSlot).filter(ScheduleSlot.id == payload.slot_id).first()
    if not slot:
        raise HTTPException(status_code=404, detail="Слот расписания не найден")
    if slot.seats_left <= 0:
        raise HTTPException(status_code=409, detail="Свободных мест больше нет")

    tg = normalize_tg(payload.telegram)
    client = db.query(Client).filter(Client.telegram.ilike(tg)).first()
    if not client:
        client = Client(
            name=payload.name.strip(),
            telegram=tg,
            status="offline",
            format="Офлайн-группа",
            consent_152fz=True,
            consent_at=utcnow(),
            bot_code=str(random.randint(100000, 999999)),
        )
        db.add(client)
        db.flush()
    else:
        if payload.name.strip():
            client.name = payload.name.strip()

    slot.seats_left -= 1
    client.total_paid += slot.price
    booking = Booking(
        client_id=client.id,
        schedule_slot_id=slot.id,
        title=slot.title,
        meta=f"{slot.date_label}, {slot.time_label} — YClients",
        amount=slot.price,
        kind="booking",
    )
    db.add(booking)
    db.commit()

    notified = send_telegram_message(
        client.telegram_user_id,
        f"<b>Запись подтверждена</b>\n\n"
        f"{slot.title}\n"
        f"Дата: {slot.date_label}, {slot.time_label}\n"
        f"Место: {slot.place}\n"
        f"Стоимость: {slot.price} ₽",
    )
    return {
        "status": "confirmed",
        "booking_id": booking.id,
        "client_id": client.id,
        "seats_left": slot.seats_left,
        "notified_telegram": notified,
    }


@router.post("/payments/self-employed")
def create_self_employed_payment(payload: SelfEmployedPaymentRequest, db: Session = Depends(get_db)):
    tg = normalize_tg(payload.telegram)
    client = db.query(Client).filter(Client.telegram.ilike(tg)).first()
    code = str(random.randint(100000, 999999))
    if not client:
        client = Client(
            name=payload.name.strip(),
            telegram=tg,
            status="active",
            format="Онлайн-доступ",
            consent_152fz=True,
            consent_at=utcnow(),
            bot_code=code,
        )
        db.add(client)
        db.flush()
    else:
        client.status = "active"
        client.bot_code = code

    receipt_num = f"2027-{random.randint(1000, 9999)}"
    client.total_paid += payload.amount
    booking = Booking(
        client_id=client.id,
        title=payload.product_title,
        meta=f"Оплачено ({payload.method}), чек НПД № {receipt_num} на {payload.email}",
        amount=payload.amount,
        kind="payment",
        receipt_number=receipt_num,
    )
    db.add(booking)
    db.commit()

    notified = send_telegram_message(
        client.telegram_user_id,
        f"<b>Оплата прошла успешно</b>\n\n"
        f"Продукт: {payload.product_title}\n"
        f"Чек НПД № {receipt_num} ({payload.amount} ₽)\n"
        f"Ваш код входа в закрытый кабинет: <code>{client.bot_code}</code>",
    )
    return {
        "status": "paid",
        "receipt_number": receipt_num,
        "access_code": client.bot_code,
        "client_id": client.id,
        "notified_telegram": notified,
    }
