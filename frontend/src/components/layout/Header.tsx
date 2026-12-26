import { useEffect, useMemo, useRef, useState } from 'react';
import { Calendar, Leaf } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import type { AppMode } from '../../types/platform';

export function Header() {
  const { mode, setMode, openDrawer, isAdmin } = usePlatform();
  const visibleTabs = useMemo<{ id: AppMode; label: string }[]>(() => {
    const base: { id: AppMode; label: string }[] = [
      { id: 'site', label: 'Сайт' },
      { id: 'cabinet', label: 'Кабинет' },
    ];
    if (isAdmin) {
      base.push({ id: 'crm', label: 'CRM' });
    }
    return base;
  }, [isAdmin]);

  const btnRefs = useRef<Record<AppMode, HTMLButtonElement | null>>({
    site: null,
    cabinet: null,
    crm: null,
  });
  const [pillStyle, setPillStyle] = useState({ left: 3, width: 64 });

  useEffect(() => {
    const syncPill = () => {
      const el = btnRefs.current[mode];
      if (!el) return;
      setPillStyle({ left: el.offsetLeft, width: el.offsetWidth });
    };
    syncPill();
    window.addEventListener('resize', syncPill);
    return () => window.removeEventListener('resize', syncPill);
  }, [mode, isAdmin]);

  return (
    <header className="sticky top-0 z-30 bg-ground/95 border-b border-line">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setMode('site')}
          className="flex items-center gap-2.5 text-left cursor-pointer"
        >
          <span className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center shrink-0">
            <Leaf className="w-4 h-4" />
          </span>
          <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-ink leading-none">
            Настя и соавтор
          </span>
        </button>

        <nav
          aria-label="Разделы платформы"
          className="relative inline-flex bg-tint border border-line rounded-full p-[3px]"
        >
          <span
            aria-hidden="true"
            className="absolute top-[3px] bottom-[3px] rounded-full bg-surface shadow-sm pointer-events-none transition-[transform,width] duration-200"
            style={{
              width: `${pillStyle.width}px`,
              transform: `translateX(${pillStyle.left - 3}px)`,
            }}
          />
          {visibleTabs.map((tab) => {
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                ref={(el) => {
                  btnRefs.current[tab.id] = el;
                }}
                type="button"
                aria-selected={active}
                onClick={() => setMode(tab.id)}
                className={`relative z-10 px-3.5 py-1.5 text-sm font-medium rounded-full cursor-pointer whitespace-nowrap transition-colors ${
                  active ? 'text-ink' : 'text-muted hover:text-ink'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center">
          <button
            type="button"
            onClick={() => openDrawer('booking')}
            className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
          >
            <Calendar className="w-4 h-4" />
            <span>Записаться</span>
          </button>
        </div>
      </div>
    </header>
  );
}
