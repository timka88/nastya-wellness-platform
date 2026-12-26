import { CreditCard } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export function HolidayProjectBand() {
  const { openDrawer, loginCabinet, setMode } = usePlatform();

  return (
    <section className="bg-deep text-[#F2F5F3]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 flex flex-col gap-5">
            <h2 className="text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.1] font-medium text-[#F2F5F3]">
              Семь утр января: мобильность и дыхание
            </h2>
            <p className="text-base leading-relaxed text-[#B6C5BD] max-w-[56ch]">
              Первый сезонный онлайн-проект на январские праздники 2027 года. Семь видеоуроков по 25 минут в закрытом кабинете, короткий трекер самочувствия и обратная связь от Насти в Telegram-боте.
            </p>
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <div>
                <div className="text-xs text-[#B6C5BD]">Стоимость участия</div>
                <div className="text-2xl font-medium tabular mt-0.5">2 900 ₽</div>
              </div>
              <div>
                <div className="text-xs text-[#B6C5BD]">Доступ к записям</div>
                <div className="text-2xl font-medium tabular mt-0.5">60 дней</div>
              </div>
              <div>
                <div className="text-xs text-[#B6C5BD]">Оплата</div>
                <div className="text-base font-medium mt-1">СБП или карта (чек НПД)</div>
              </div>
            </div>
            <div className="pt-3 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openDrawer('payment')}
                className="btn-on-deep px-6 py-3 text-sm sm:text-base inline-flex items-center gap-2"
              >
                <CreditCard className="w-4 h-4" />
                <span>Оплатить участие</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  loginCabinet('Алина Соколова');
                  setMode('cabinet');
                }}
                className="px-5 py-3 rounded-full border border-line-deep text-sm sm:text-base text-[#F2F5F3] hover:bg-[#1F312A] cursor-pointer transition-colors"
              >
                Открыть пример урока
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border border-line-deep">
              <img
                src="./images/lesson-cover.jpg"
                alt="Утренняя домашняя дыхательная практика в светлой комнате"
                className="w-full h-auto object-cover aspect-[16/10]"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
