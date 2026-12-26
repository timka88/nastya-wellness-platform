import React, { useEffect, useState } from 'react';
import { ExternalLink, Loader2, LockOpen, Send } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

const TG_BASE = 'https://' + 't.me/';

export function TelegramAuthGate() {
  const { startTelegramLogin, pollTelegramLogin, loginCabinet } = usePlatform();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [consent, setConsent] = useState(true);
  const [error, setError] = useState('');
  const [tgPending, setTgPending] = useState<{ token: string; deepLink: string; botUsername: string } | null>(null);

  useEffect(() => {
    if (!tgPending) return;
    let cancelled = false;

    const timer = window.setInterval(async () => {
      if (cancelled) return;
      const done = await pollTelegramLogin(tgPending.token);
      if (done && !cancelled) {
        setTgPending(null);
      }
    }, 2000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [tgPending, pollTelegramLogin]);

  const handleTelegramClick = async () => {
    if (!consent) {
      setError('Для входа и синхронизации с ботом требуется согласие на обработку данных по 152-ФЗ.');
      return;
    }
    setError('');
    const started = await startTelegramLogin();
    if (!started) return;

    const deepLink = `${TG_BASE}${started.botUsername}?start=login_${started.token}`;
    setTgPending({ token: started.token, deepLink, botUsername: started.botUsername });
    window.open(deepLink, '_blank', 'noopener,noreferrer');
  };

  const handleCodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) {
      setError('Для входа и сохранения чек-инов требуется согласие на обработку данных по 152-ФЗ.');
      return;
    }
    if (code.trim().length !== 6) {
      setError('Введите 6-значный код из Telegram-бота.');
      return;
    }
    setError('');
    const ok = await loginCabinet(name, code);
    if (!ok) {
      setError('Неверный 6-значный код. Получите актуальный код в Telegram-боте или войдите кнопкой выше.');
    }
  };

  return (
    <section className="max-w-lg mx-auto bg-surface border border-line rounded-2xl p-6 sm:p-8 flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <span className="w-10 h-10 rounded-full bg-accent-soft text-accent flex items-center justify-center shrink-0">
          <Send className="w-5 h-5" />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium text-ink leading-none">
            Вход в личный кабинет
          </h1>
          <p className="text-sm text-muted mt-1">
            В один клик через Telegram или по 6-значному коду из бота
          </p>
        </div>
      </div>

      {/* 152-FZ Consent */}
      <label className="flex items-start gap-2.5 cursor-pointer select-none p-3 rounded-xl bg-ground border border-line">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          className="mt-0.5 w-4 h-4 accent-accent rounded cursor-pointer"
        />
        <span className="text-xs leading-relaxed text-muted">
          Даю согласие на обработку персональных данных и заметок о самочувствии по 152-ФЗ (синхронизация кабинета с клиентским ботом, без доступа к личным перепискам).
        </span>
      </label>

      {error && <p className="text-xs text-warn bg-warn-soft px-3 py-2 rounded-lg">{error}</p>}

      {/* Primary Option: 1-click Telegram Login */}
      {!tgPending ? (
        <button
          type="button"
          onClick={handleTelegramClick}
          className="btn-primary w-full py-3.5 text-sm inline-flex items-center justify-center gap-2"
        >
          <Send className="w-4 h-4" />
          <span>Войти через Telegram</span>
        </button>
      ) : (
        <div className="p-4 rounded-xl bg-tint border border-line flex flex-col gap-3">
          <div className="flex items-center gap-2.5 text-sm font-medium text-ink">
            <Loader2 className="w-4 h-4 text-accent animate-spin shrink-0" />
            <span>Ждём подтверждения в @{tgPending.botUsername}</span>
          </div>
          <p className="text-xs text-muted leading-relaxed">
            Нажмите «Запустить» (Start) в открывшемся окне Telegram — кабинет откроется здесь автоматически.
          </p>
          <div className="flex flex-wrap gap-2 pt-1">
            <a
              href={tgPending.deepLink}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary px-4 py-2 text-xs inline-flex items-center gap-1.5"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Открыть бота повторно</span>
            </a>
            <button
              type="button"
              onClick={() => setTgPending(null)}
              className="btn-secondary px-3.5 py-2 text-xs"
            >
              Отменить
            </button>
          </div>
        </div>
      )}

      {/* Divider */}
      <div className="flex items-center gap-3 text-xs text-muted">
        <span className="flex-1 h-px bg-line" />
        <span>или по коду из бота</span>
        <span className="flex-1 h-px bg-line" />
      </div>

      {/* Secondary Option: 6-digit Code */}
      <form onSubmit={handleCodeSubmit} className="flex flex-col gap-3.5">
        <div>
          <label htmlFor="authName" className="block text-xs font-medium text-ink mb-1">
            Имя (необязательно)
          </label>
          <input
            id="authName"
            type="text"
            value={name}
            placeholder="Ваше имя"
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-ground text-sm text-ink placeholder:text-muted/60"
          />
        </div>

        <div>
          <label htmlFor="authCode" className="block text-xs font-medium text-ink mb-1">
            6-значный код доступа
          </label>
          <input
            id="authCode"
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="000000"
            className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-ground text-base tracking-[0.25em] font-medium tabular text-ink placeholder:text-muted/50"
          />
        </div>

        <button
          type="submit"
          className="btn-secondary w-full py-2.5 text-sm inline-flex items-center justify-center gap-2"
        >
          <LockOpen className="w-4 h-4" />
          <span>Войти по коду</span>
        </button>
      </form>
    </section>
  );
}
