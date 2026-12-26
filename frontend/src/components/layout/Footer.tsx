import { usePlatform } from '../../context/PlatformContext';

export function Footer() {
  const { setMode } = usePlatform();

  return (
    <footer className="border-t border-line bg-ground">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-sm text-muted">
        <div>
          <span className="font-medium text-ink">Настя и соавтор</span>
          <span className="mx-2 text-[#B9C7BE]">|</span>
          <span>Офлайн и онлайн wellness-практики</span>
        </div>
        <div className="flex flex-wrap items-center gap-5">
          <a href="#about-section" className="hover:text-ink transition-colors">
            Обо мне
          </a>
          <a href="#formats-section" className="hover:text-ink transition-colors">
            Форматы
          </a>
          <a href="#schedule-section" className="hover:text-ink transition-colors">
            Расписание
          </a>
          <button
            type="button"
            onClick={() => setMode('cabinet')}
            className="hover:text-ink transition-colors cursor-pointer"
          >
            Личный кабинет
          </button>
        </div>
      </div>
    </footer>
  );
}
