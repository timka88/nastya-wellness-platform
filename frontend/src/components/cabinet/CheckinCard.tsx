import React, { useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

const BODY_OPTIONS = [
  'Лёгкость и тепло в спине',
  'Немного устали плечи',
  'Тянуло поясницу, нужен мягкий вариант',
  'Ровное спокойное состояние',
];

export function CheckinCard() {
  const { submitCheckin, cabinetCheckins } = usePlatform();
  const [energy, setEnergy] = useState(4);
  const [body, setBody] = useState(BODY_OPTIONS[0]);
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitCheckin(energy, body, note);
    setNote('');
  };

  return (
    <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6">
      <h3 className="text-2xl font-medium text-ink">Чек-ин после практики</h3>
      <p className="text-xs text-muted mt-1 mb-4">
        Синхронизируется в обе стороны с Telegram-ботом и сразу виден в CRM Насти.
      </p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <span className="block text-xs font-medium text-ink mb-2">Уровень энергии сейчас</span>
          <div className="grid grid-cols-5 gap-1.5">
            {[1, 2, 3, 4, 5].map((val) => {
              const active = val === energy;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setEnergy(val)}
                  className={`py-2 rounded-lg border text-sm tabular font-medium cursor-pointer transition-colors ${
                    active ? 'border-accent bg-accent text-white' : 'border-line bg-surface text-ink'
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="bodySelect" className="block text-xs font-medium text-ink mb-1.5">
            Ощущения в теле
          </label>
          <select
            id="bodySelect"
            value={body}
            onChange={(e) => setBody(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-line bg-ground text-sm text-ink"
          >
            {BODY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="checkinNote" className="block text-xs font-medium text-ink mb-1.5">
            Короткая заметка для Насти
          </label>
          <textarea
            id="checkinNote"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Например: стало легче дышать на выдохе"
            className="w-full px-3 py-2 rounded-lg border border-line bg-ground text-sm text-ink resize-none placeholder:text-muted/60"
          />
        </div>

        <button
          type="submit"
          className="btn-primary w-full py-2.5 text-sm inline-flex items-center justify-center gap-2"
        >
          <CheckCircle2 className="w-4 h-4" />
          <span>Сохранить чек-ин</span>
        </button>
      </form>

      {cabinetCheckins.length > 0 && (
        <div className="mt-5 pt-4 border-t border-line flex flex-col gap-2">
          <div className="text-xs font-medium text-muted">Последние чек-ины (сайт и Telegram)</div>
          {cabinetCheckins.slice(0, 3).map((ch) => (
            <div key={ch.id} className="p-2.5 rounded-lg bg-ground border border-line text-xs">
              <div className="flex items-center justify-between text-muted mb-0.5">
                <span className="tabular">{ch.date}</span>
                <span className="font-medium text-ink tabular">Энергия {ch.energy}/5</span>
              </div>
              <div className="text-ink font-medium">{ch.body}</div>
              {ch.note && <div className="text-muted mt-0.5">{ch.note}</div>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
