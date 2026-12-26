from sqlalchemy.orm import Session
from .models import BackupLog, Booking, Checkin, Client, ForwardedNote, Lesson, LessonProgress, ScheduleSlot, utcnow


def seed_initial_data(db: Session) -> None:
    if db.query(ScheduleSlot).count() == 0:
        slots = [
            ScheduleSlot(
                id="s1", date_label="24 янв, вс", time_label="11:00–14:00",
                title="Первый офлайн-интенсив «Январский перезапуск»",
                place="Зал на Покровке (YClients)", slot_type="event",
                type_label="Событие", price=4900, seats_left=3, seats_total=12,
            ),
            ScheduleSlot(
                id="s2", date_label="26 янв, вт", time_label="09:30–10:45",
                title="Утренняя мобильность позвоночника",
                place="Зал на Покровке (YClients)", slot_type="offline",
                type_label="Офлайн", price=1800, seats_left=4, seats_total=10,
            ),
            ScheduleSlot(
                id="s3", date_label="28 янв, чт", time_label="19:00–20:00",
                title="Дыхание и снятие напряжения после рабочего дня",
                place="Онлайн-эфир (ссылка в боте)", slot_type="online",
                type_label="Онлайн", price=1200, seats_left=14, seats_total=25,
            ),
            ScheduleSlot(
                id="s4", date_label="30 янв, сб", time_label="10:30–11:45",
                title="Сила центра и мягкая растяжка",
                place="Зал на Покровке (YClients)", slot_type="offline",
                type_label="Офлайн", price=1800, seats_left=2, seats_total=10,
            ),
        ]
        db.add_all(slots)

    if db.query(Lesson).count() == 0:
        lessons = [
            Lesson(
                id="l1", title="Урок 1. Мягкое раскрытие грудного отдела",
                duration_label="24:00", duration_sec=1440,
                description="Коврик и спокойное дыхание. Снимаем утреннюю скованность плеч и шеи.",
                sort_order=1,
            ),
            Lesson(
                id="l2", title="Урок 2. Мобильность тазобедренных суставов",
                duration_label="28:00", duration_sec=1680,
                description="Плавные перекаты и работа со стабильностью таза без резких амплитуд.",
                sort_order=2,
            ),
            Lesson(
                id="l3", title="Урок 3. Диафрагмальное дыхание и опора центра",
                duration_label="19:00", duration_sec=1140,
                description="Синхронизация выдоха с глубокими мышцами живота для разгрузки поясницы.",
                sort_order=3,
            ),
            Lesson(
                id="l4", title="Урок 4. Вечерняя декомпрессия после долгого сидения",
                duration_label="22:00", duration_sec=1320,
                description="Спокойная последовательность перед сном, которую удобно делать дома.",
                sort_order=4,
            ),
        ]
        db.add_all(lessons)

    if db.query(Client).count() == 0:
        alina = Client(
            name="Алина Соколова", telegram="@alina_sok", status="active",
            format="Онлайн-доступ", consent_152fz=True, consent_at=utcnow(),
            bot_code="482910", total_paid=2900, last_energy=4,
        )
        katya = Client(
            name="Екатерина Морозова", telegram="@katya_moroz", status="offline",
            format="Офлайн-группа", consent_152fz=True, consent_at=utcnow(),
            bot_code="731044", total_paid=6700, last_energy=5,
        )
        daria = Client(
            name="Дарья Лебедева", telegram="@daria_leb", status="attention",
            format="Персонально", consent_152fz=True, consent_at=utcnow(),
            bot_code="195820", total_paid=5500, last_energy=2,
        )
        db.add_all([alina, katya, daria])
        db.flush()

        db.add(Booking(
            client_id=alina.id, title="Семь утр января: мобильность и дыхание",
            meta="Оплачено СБП, чек НПД № 2027-0114", amount=2900,
            kind="payment", receipt_number="2027-0114",
        ))
        db.add(LessonProgress(client_id=alina.id, lesson_id="l1", completed=True))
        db.add(Checkin(
            client_id=alina.id, energy=4, body_state="Лёгкость и тепло в спине",
            note="Понравился темп первого урока, плечи расслабились.",
        ))
        db.add(Checkin(
            client_id=daria.id, energy=2, body_state="Тянуло поясницу, нужен мягкий вариант",
            note="После перелёта чувствую зажим справа.",
        ))
        db.add(ForwardedNote(
            client_id=daria.id, text="Отправить адаптированный комплекс на разгрузку поясницы.",
        ))

    if db.query(BackupLog).count() == 0:
        db.add_all([
            BackupLog(target="host_snapshot", status="ok", checksum="sha256:host-verified"),
            BackupLog(target="s3_cloud", status="ok", checksum="sha256:s3-verified"),
            BackupLog(target="cold_archive", status="ok", checksum="sha256:cold-verified"),
        ])

    db.commit()
