import { useState } from 'react';
import { usePlatform } from '../../context/PlatformContext';
import { formatRub } from '../../services/api';
import type { ScheduleType } from '../../types/platform';

const FILTERS: { id: 'all' | ScheduleType; label: string }[] = [
  { id: 'all', label: 'Все форматы' },
  { id: 'offline', label: 'Офлайн в зале' },
  { id: 'online', label: 'Онлайн-эфир' },
  { id: 'event', label: 'Событие' },
];

export function ScheduleSection() {
  const { schedule, openDrawer } = usePlatform();
  const [filter, setFilter] = useState<'all' | ScheduleType>('all');

  const items = schedule.filter((s) => filter === 'all' || s.type === filter);

  return (
    <section id="schedule-section" className="border-t border-line bg-surface">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <h2 className="text-3xl sm:text-4xl font-medium text-ink">Расписание на январь 2027</h2>
            <p className="text-sm sm:text-base text-muted mt-2">
              Свободные места обновляются сразу после бронирования.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Фильтр расписания">
            {FILTERS.map((f) => {
              const active = filter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilter(f.id)}
                  className={`px-4 py-2 text-sm rounded-full border cursor-pointer transition-colors ${
                    active
                      ? 'border-accent bg-accent text-white'
                      : 'border-line bg-transparent text-ink hover:bg-tint'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col">
          {items.map((s) => {
            const soldOut = s.seatsLeft === 0;
            const lowSeats = s.seatsLeft <= 3 && s.seatsLeft > 0;
            const seatClass = soldOut
              ? 'bg-tint text-muted'
              : lowSeats
                ? 'bg-warn-soft text-warn'
                : 'bg-accent-soft text-accent';

            return (
              <div
                key={s.id}
                className="ledger-row py-5 px-2 sm:px-4 grid grid-cols-1 md:grid-cols-12 gap-4 items-center"
              >
                <div className="md:col-span-3">
                  <div className="text-base font-medium tabular text-ink">{s.date}</div>
                  <div className="text-sm tabular text-muted">{s.time}</div>
                </div>
                <div className="md:col-span-4">
                  <div className="text-base font-medium text-ink">{s.title}</div>
                  <div className="text-xs text-muted mt-0.5">{s.place}</div>
                </div>
                <div className="md:col-span-2">
                  <span
                    className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium tabular ${seatClass}`}
                  >
                    {soldOut ? 'Мест нет' : `Осталось ${s.seatsLeft} из ${s.seatsTotal}`}
                  </span>
                </div>
                <div className="md:col-span-1 text-base font-medium tabular text-ink md:text-right">
                  {formatRub(s.price)}
                </div>
                <div className="md:col-span-2 md:text-right">
                  <button
                    type="button"
                    disabled={soldOut}
                    onClick={() => openDrawer('booking', s.id)}
                    className={`${
                      soldOut ? 'btn-secondary opacity-50 cursor-not-allowed' : 'btn-primary'
                    } px-4 py-2 text-xs sm:text-sm w-full md:w-auto`}
                  >
                    {soldOut ? 'Лист ожидания' : 'Записаться'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
