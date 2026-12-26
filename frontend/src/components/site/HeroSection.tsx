import { CalendarPlus } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export function HeroSection() {
  const { openDrawer } = usePlatform();

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 sm:pt-12 pb-14 sm:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        <div className="lg:col-span-5 flex flex-col gap-6">
          <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.06] font-medium text-ink">
            Движение, которое остаётся в теле после зала
          </h1>
          <p className="text-base sm:text-lg leading-relaxed text-muted max-w-[44ch]">
            Совместная wellness-практика Насти и соавтора: камерные офлайн-встречи с конца января 2027 и спокойная онлайн-библиотека для дома.
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => openDrawer('booking')}
              className="btn-primary px-6 py-3 text-sm sm:text-base inline-flex items-center gap-2"
            >
              <CalendarPlus className="w-4 h-4" />
              <span>Записаться на занятие</span>
            </button>
            <a
              href="#schedule-section"
              className="btn-secondary px-5 py-3 text-sm sm:text-base inline-flex items-center gap-2"
            >
              <span>Расписание января</span>
            </a>
          </div>
          <div className="pt-4 border-t border-line grid grid-cols-2 gap-4 text-sm">
            <div>
              <div className="text-muted">Ближайший офлайн-старт</div>
              <div className="font-medium text-ink tabular mt-0.5">24 января 2027</div>
            </div>
            <div>
              <div className="text-muted">Онлайн-доступ</div>
              <div className="font-medium text-ink mt-0.5">Через Telegram-бот</div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <figure className="overflow-hidden rounded-2xl border border-line bg-tint">
            <img
              src="./images/hero-studio.jpg"
              alt="Светлый зал для практик с естественным утренним светом и занятием по мобильности позвоночника"
              className="w-full h-auto object-cover aspect-[16/10] sm:aspect-[16/9]"
            />
          </figure>
        </div>
      </div>
    </section>
  );
}
