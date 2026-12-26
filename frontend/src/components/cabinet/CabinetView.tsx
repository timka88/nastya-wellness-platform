import { ShieldCheck } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { formatRub } from '../../services/api';
import { TelegramAuthGate } from './TelegramAuthGate';
import { LessonPlayer } from './LessonPlayer';
import { CheckinCard } from './CheckinCard';

export function CabinetView() {
  const { isCabinetAuth, currentUserName, bookings, logoutCabinet, openDrawer } = usePlatform();

  return (
    <main className="flex-1 view-enter">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {!isCabinetAuth ? (
          <TelegramAuthGate />
        ) : (
          <div className="flex flex-col gap-8">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-line">
              <div>
                <h1 className="text-3xl sm:text-4xl font-medium text-ink">
                  Добро пожаловать, {currentUserName.split(' ')[0]}
                </h1>
                <p className="text-sm text-muted mt-1">
                  Доступ «Семь утр января» активен до 25 марта 2027
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-accent-soft text-accent text-xs font-medium">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>152-ФЗ подтверждено</span>
                </span>
                <button type="button" onClick={logoutCabinet} className="btn-secondary px-4 py-1.5 text-xs">
                  Выйти
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              <div className="lg:col-span-8">
                <LessonPlayer />
              </div>
              <div className="lg:col-span-4 flex flex-col gap-6">
                <CheckinCard />

                <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-2xl font-medium text-ink">Мои записи и чеки</h3>
                    <button
                      type="button"
                      onClick={() => openDrawer('booking')}
                      className="text-xs font-medium text-accent hover:underline cursor-pointer"
                    >
                      Новая запись
                    </button>
                  </div>
                  <div className="flex flex-col gap-2.5 text-sm">
                    {bookings.map((b) => (
                      <div
                        key={b.id}
                        className="p-3 rounded-xl bg-ground border border-line flex items-start justify-between gap-3"
                      >
                        <div>
                          <div className="font-medium text-ink text-sm">{b.title}</div>
                          <div className="text-xs text-muted mt-0.5">{b.meta}</div>
                        </div>
                        <div className="text-xs font-medium tabular text-accent shrink-0">
                          {formatRub(b.amount)}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
