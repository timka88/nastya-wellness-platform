import { CheckCircle2 } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export function ToastStack() {
  const { toasts } = usePlatform();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="pointer-events-auto bg-deep text-[#F2F5F3] border border-line-deep rounded-xl px-4 py-3 shadow-lg flex items-start gap-3 view-enter"
        >
          <CheckCircle2 className="w-4 h-4 text-[#8ED1B5] shrink-0 mt-0.5" />
          <div className="text-sm leading-snug">
            <div className="font-medium">{t.title}</div>
            {t.subtitle && <div className="text-xs text-[#B6C5BD] mt-0.5">{t.subtitle}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
