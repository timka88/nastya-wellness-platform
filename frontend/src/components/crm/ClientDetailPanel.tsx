import React, { useState } from 'react';
import { CalendarCheck, Shield, ShieldCheck } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import type { ClientProfile } from '../../types/platform';

export function ClientDetailPanel({ client }: { client?: ClientProfile }) {
  const { regenerateClientCode, addForwardedNote, updateClientRole } = usePlatform();
  const [noteText, setNoteText] = useState('');

  if (!client) {
    return (
      <div className="bg-surface border border-line rounded-2xl p-6 text-sm text-muted">
        Выберите клиента из списка.
      </div>
    );
  }

  const isClientAdmin = client.role === 'admin';

  const handleNoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    addForwardedNote(client.id, noteText);
    setNoteText('');
  };

  return (
    <div className="bg-surface border border-line rounded-2xl p-5 sm:p-6 flex flex-col gap-5">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-line">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h2 className="text-2xl font-medium text-ink">{client.name}</h2>
            {isClientAdmin && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-ink text-white text-xs font-medium">
                <Shield className="w-3 h-3" />
                <span>Админ</span>
              </span>
            )}
          </div>
          <div className="text-sm text-muted">{client.telegram}</div>
          <button
            type="button"
            onClick={() => void updateClientRole(client.id, isClientAdmin ? 'client' : 'admin')}
            className="mt-2 text-xs font-medium text-accent hover:underline cursor-pointer"
          >
            {isClientAdmin ? 'Снять права администратора' : 'Выдать права администратора (доступ к CRM)'}
          </button>
        </div>
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-accent-soft text-accent text-xs font-medium shrink-0">
          <ShieldCheck className="w-3.5 h-3.5" />
          <span>152-ФЗ</span>
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 text-sm">
        <div className="p-3 rounded-xl bg-ground border border-line">
          <div className="text-xs text-muted">Уроки</div>
          <div className="font-medium tabular mt-0.5">{client.lessonsDone}</div>
        </div>
        <div className="p-3 rounded-xl bg-ground border border-line">
          <div className="text-xs text-muted">Энергия</div>
          <div className="font-medium tabular mt-0.5">{client.lastEnergy} из 5</div>
        </div>
        <div className="p-3 rounded-xl bg-ground border border-line">
          <div className="text-xs text-muted">Код бота</div>
          <div className="font-medium tabular mt-0.5">{client.botCode}</div>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-medium text-ink">Чек-ины самочувствия</h3>
          <button
            type="button"
            onClick={() => regenerateClientCode(client.id)}
            className="text-xs font-medium text-accent hover:underline cursor-pointer"
          >
            Обновить код бота
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {client.checkins.length > 0 ? (
            client.checkins.map((ch) => (
              <div key={ch.id} className="p-3 rounded-xl bg-ground border border-line text-xs">
                <div className="flex items-center justify-between text-muted mb-1">
                  <span className="tabular">{ch.date}</span>
                  <span className="font-medium text-ink tabular">Энергия {ch.energy}/5</span>
                </div>
                <div className="font-medium text-ink">{ch.body}</div>
                {ch.note && <div className="text-muted mt-1">{ch.note}</div>}
              </div>
            ))
          ) : (
            <div className="text-xs text-muted">Чек-инов пока нет.</div>
          )}
        </div>
      </div>

      <div>
        <h3 className="text-lg font-medium text-ink mb-2">Записи и покупки</h3>
        <ul className="flex flex-col gap-1.5 text-xs text-muted">
          {client.bookings.map((b, idx) => (
            <li key={`${b}-${idx}`} className="flex items-center gap-2">
              <CalendarCheck className="w-3.5 h-3.5 text-accent shrink-0" />
              <span>{b}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="pt-3 border-t border-line">
        <h3 className="text-lg font-medium text-ink mb-1">Ручная заметка (пересланное из чата)</h3>
        <p className="text-xs text-muted mb-2.5">
          Вместо чтения личных переписок — осознанное добавление важных деталей для следующего занятия.
        </p>
        <div className="flex flex-col gap-2 mb-3">
          {client.forwardedNotes.map((n) => (
            <div key={n.id} className="text-xs px-3 py-2 rounded-lg bg-tint text-ink">
              <span className="text-muted tabular mr-1.5">{n.date}:</span>
              {n.text}
            </div>
          ))}
        </div>
        <form onSubmit={handleNoteSubmit} className="flex gap-2">
          <input
            type="text"
            required
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            placeholder="Добавить заметку по клиенту"
            className="flex-1 px-3 py-2 rounded-lg border border-line bg-ground text-xs text-ink"
          />
          <button type="submit" className="btn-secondary px-3.5 py-2 text-xs">
            Сохранить
          </button>
        </form>
      </div>
    </div>
  );
}
