import React, { useState } from 'react';
import { LockOpen, Send } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

export function TelegramAuthGate() {
  const { activeBotCode, requestNewBotCode, loginCabinet } = usePlatform();
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [consent, setConsent] = useState(true);
  const [error, setError] = useState('');

  const handleRequestCode = () => {
    const fresh = requestNewBotCode();
    setCode(fresh);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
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
      setError('Неверный 6-значный код. Получи актуальный код в Telegram-боте или проверь вкладку CRM.');
    }
  };

  return (
    <section className="max-w-lg mx-auto bg-surface border border-line rounded-2xl p-6 sm:p-8">
      <div className="flex items-center gap-3 mb-5">
        <span className="w-10 h-10 rounded-full bg-accent-soft text-accent flex items-center justify-center shrink-0">
          <Send className="w-5 h-5" />
        </span>
        <div>
          <h1 className="text-2xl sm:text-3xl font-medium text-ink leading-none">
            Вход через Telegram-бот
          </h1>
          <p className="text-sm text-muted mt-1">
            Без паролей — по одноразовому коду из @nastya_wellness_bot
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="authName" className="block text-sm font-medium text-ink mb-1.5">
            Ваше имя
          </label>
          <input
            id="authName"
            type="text"
            required
            value={name}
            placeholder="Ваше имя"
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-ground text-sm text-ink placeholder:text-muted/60"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="authCode" className="block text-sm font-medium text-ink">
              Код доступа из бота
            </label>
            <button
              type="button"
              onClick={handleRequestCode}
              className="text-xs font-medium text-accent hover:underline cursor-pointer"
            >
              Запросить новый код в боте
            </button>
          </div>
          <input
            id="authCode"
            type="text"
            inputMode="numeric"
            maxLength={6}
            required
            value={code}
            onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
            placeholder="6 цифр"
            className="w-full px-3.5 py-2.5 rounded-lg border border-line bg-ground text-base tracking-[0.25em] font-medium tabular text-ink"
          />
          <p className="text-xs text-muted mt-1.5">
            Для быстрого входа в прототипе подставлен действующий код{' '}
            <span className="font-medium text-ink tabular">{activeBotCode}</span>.
          </p>
        </div>

        <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-accent rounded cursor-pointer"
          />
          <span className="text-xs leading-relaxed text-muted">
            Даю согласие на обработку персональных данных и заметок о самочувствии в соответствии с 152-ФЗ (хранение в клиентской базе проекта, без доступа к личным перепискам Telegram).
          </span>
        </label>

        {error && <p className="text-xs text-warn bg-warn-soft px-3 py-2 rounded-lg">{error}</p>}

        <button
          type="submit"
          className="btn-primary w-full py-3 text-sm mt-1 inline-flex items-center justify-center gap-2"
        >
          <LockOpen className="w-4 h-4" />
          <span>Войти в закрытый кабинет</span>
        </button>
      </form>
    </section>
  );
}
