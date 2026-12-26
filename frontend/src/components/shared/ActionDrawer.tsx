import React, { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatRub } from '../../services/api';

export function ActionDrawer() {
  const {
    drawer,
    closeDrawer,
    schedule,
    confirmBooking,
    confirmPayment,
  } = usePlatform();

  const availableSlot =
    schedule.find((s) => s.id === drawer.scheduleId && s.seatsLeft > 0) ||
    schedule.find((s) => s.seatsLeft > 0) ||
    schedule[0];

  const [slotId, setSlotId] = useState(availableSlot?.id || '');
  const [name, setName] = useState('');
  const [telegram, setTelegram] = useState('');
  const [payMethod, setPayMethod] = useState('СБП');
  const [email, setEmail] = useState('');
  const mouseDownOnBackdropRef = useRef(false);

  useEffect(() => {
    if (drawer.open) {
      setSlotId(availableSlot?.id || '');
      setName('');
      setTelegram('');
      setEmail('');
    }
  }, [drawer.open, drawer.scheduleId, availableSlot?.id]);

  useEffect(() => {
    if (!drawer.open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeDrawer();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawer.open, closeDrawer]);

  if (!drawer.open) return null;

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    confirmBooking(slotId, name, telegram);
  };

  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    confirmPayment(payMethod, email);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-heading"
      onMouseDown={(e) => {
        mouseDownOnBackdropRef.current = e.target === e.currentTarget;
      }}
      onClick={(e) => {
        const shouldClose = mouseDownOnBackdropRef.current && e.target === e.currentTarget;
        mouseDownOnBackdropRef.current = false;
        if (shouldClose) closeDrawer();
      }}
      className="fixed inset-0 z-50 bg-ink/40 flex justify-end"
    >
      <div className="w-full max-w-md bg-surface h-full flex flex-col border-l border-line overflow-y-auto view-enter">
        <div className="px-6 py-5 border-b border-line flex items-center justify-between sticky top-0 bg-surface z-10">
          <h2 id="drawer-heading" className="text-2xl font-medium text-ink">
            {drawer.mode === 'booking' ? 'Запись через YClients' : 'Оплата онлайн-доступа'}
          </h2>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Закрыть панель"
            className="w-9 h-9 rounded-full hover:bg-tint flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5 text-ink" />
          </button>
        </div>

        <div className="p-6 flex-1 flex flex-col gap-5">
          {drawer.mode === 'booking' ? (
            <>
              <p className="text-sm text-muted">
                Выберите слот в расписании. После подтверждения место закрепится за вами, а напоминание придёт в Telegram-бот.
              </p>
              <form onSubmit={handleBookingSubmit} className="flex flex-col gap-4">
                <div>
                  <label htmlFor="bookSlot" className="block text-xs font-medium text-ink mb-1.5">
                    Занятие и дата
                  </label>
                  <select
                    id="bookSlot"
                    value={slotId}
                    onChange={(e) => setSlotId(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-ground text-sm text-ink"
                  >
                    {schedule.map((s) => (
                      <option key={s.id} value={s.id} disabled={s.seatsLeft === 0}>
                        {s.date}, {s.time} — {s.title} ({formatRub(s.price)})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="bookName" className="block text-xs font-medium text-ink mb-1.5">
                    Имя
                  </label>
                  <input
                    id="bookName"
                    type="text"
                    required
                    value={name}
                    placeholder="Ваше имя"
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-ground text-sm text-ink placeholder:text-muted/60"
                  />
                </div>
                <div>
                  <label htmlFor="bookTg" className="block text-xs font-medium text-ink mb-1.5">
                    Telegram для напоминания
                  </label>
                  <input
                    id="bookTg"
                    type="text"
                    required
                    value={telegram}
                    placeholder="@username"
                    onChange={(e) => setTelegram(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-ground text-sm text-ink placeholder:text-muted/60"
                  />
                </div>
                <label className="flex items-start gap-2.5 cursor-pointer">
                  <input type="checkbox" required defaultChecked className="mt-0.5 w-4 h-4 accent-accent" />
                  <span className="text-xs text-muted">
                    Согласие на обработку данных по 152-ФЗ для записи и уведомлений.
                  </span>
                </label>
                <button type="submit" className="btn-primary w-full py-3 text-sm mt-2">
                  Подтвердить запись
                </button>
              </form>
            </>
          ) : (
            <>
              <div className="p-4 rounded-xl bg-ground border border-line">
                <div className="text-xs text-muted">Продукт</div>
                <div className="text-base font-medium text-ink mt-0.5">
                  Семь утр января: мобильность и дыхание
                </div>
                <div className="flex items-center justify-between mt-3 pt-3 border-t border-line text-sm">
                  <span className="text-muted">К оплате (чек самозанятого НПД)</span>
                  <span className="font-medium tabular text-ink">2 900 ₽</span>
                </div>
              </div>

              <form onSubmit={handlePaymentSubmit} className="flex flex-col gap-4">
                <div>
                  <div className="text-xs font-medium text-ink mb-2">Способ оплаты</div>
                  <div className="grid grid-cols-2 gap-2.5">
                    {['СБП', 'Банковская карта'].map((method) => {
                      const active = payMethod === method;
                      return (
                        <label
                          key={method}
                          className={`flex items-center gap-2 p-3 rounded-xl border cursor-pointer text-sm font-medium ${
                            active ? 'border-accent bg-tint' : 'border-line bg-surface'
                          }`}
                        >
                          <input
                            type="radio"
                            name="payMethod"
                            value={method}
                            checked={active}
                            onChange={() => setPayMethod(method)}
                            className="accent-accent"
                          />
                          <span>{method === 'Банковская карта' ? 'Карта РФ' : method}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>
                <div>
                  <label htmlFor="payEmail" className="block text-xs font-medium text-ink mb-1.5">
                    Почта для чека «Мой налог»
                  </label>
                  <input
                    id="payEmail"
                    type="email"
                    required
                    value={email}
                    placeholder="name@example.com"
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-ground text-sm text-ink placeholder:text-muted/60"
                  />
                </div>
                <p className="text-xs text-muted">
                  Сразу после оплаты бот выдаст 6-значный код и откроет закрытый кабинет с видеоуроками.
                </p>
                <button type="submit" className="btn-primary w-full py-3 text-sm">
                  Оплатить 2 900 ₽
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
