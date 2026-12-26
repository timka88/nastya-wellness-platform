import React, { useState } from 'react';
import { Download, HardDrive, Lock, Search, UserPlus } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';
import { exportClientsToCsv, formatRub } from '../../services/api';
import type { ClientStatus } from '../../types/platform';
import { BackupStatusStrip } from './BackupStatusStrip';
import { ClientDetailPanel } from './ClientDetailPanel';

const STATUS_FILTERS: { id: 'all' | ClientStatus; label: string }[] = [
  { id: 'all', label: 'Все' },
  { id: 'active', label: 'Активный доступ' },
  { id: 'offline', label: 'Офлайн-запись' },
  { id: 'attention', label: 'Нужен контакт' },
];

export function CrmView() {
  const { clients, addClient, notify, isAdmin, setMode } = usePlatform();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | ClientStatus>('all');
  const [selectedId, setSelectedId] = useState(clients[0]?.id || 'c1');
  const [showAddForm, setShowAddForm] = useState(false);
  const [newName, setNewName] = useState('');
  const [newTg, setNewTg] = useState('');
  const [newFormat, setNewFormat] = useState('Онлайн-доступ');
  const [backupLabel, setBackupLabel] = useState('Последняя проверка: сегодня');

  if (!isAdmin) {
    return (
      <main className="flex-1 view-enter">
        <div className="max-w-lg mx-auto px-4 sm:px-6 py-16">
          <div className="bg-surface border border-line rounded-2xl p-6 sm:p-8 text-center flex flex-col items-center gap-4">
            <span className="w-12 h-12 rounded-full bg-tint text-accent flex items-center justify-center">
              <Lock className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-medium text-ink">Доступ только для администраторов</h1>
            <p className="text-sm text-muted">
              Раздел CRM открыт для Насти и администраторов платформы. Войдите в личный кабинет через
              Telegram-аккаунт с правами администратора.
            </p>
            <button
              type="button"
              onClick={() => setMode('cabinet')}
              className="btn-primary px-5 py-2.5 text-sm"
            >
              Перейти ко входу в кабинет
            </button>
          </div>
        </div>
      </main>
    );
  }

  const q = search.trim().toLowerCase();
  const filtered = clients.filter((c) => {
    const matchStatus = statusFilter === 'all' || c.status === statusFilter;
    const matchText =
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.telegram.toLowerCase().includes(q) ||
      c.format.toLowerCase().includes(q) ||
      c.checkins.some((ch) => ch.note.toLowerCase().includes(q) || ch.body.toLowerCase().includes(q));
    return matchStatus && matchText;
  });

  const activeClient = clients.find((c) => c.id === selectedId) || filtered[0] || clients[0];

  const handleAddSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newTg.trim()) return;
    const id = await addClient(newName, newTg, newFormat);
    setSelectedId(id);
    setNewName('');
    setNewTg('');
    setShowAddForm(false);
  };

  const handleBackupCheck = () => {
    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    setBackupLabel(`Проверено в ${hh}:${mm}: все 3 копии целы`);
    notify('Бэкап 3-2-1 проверен', 'Хостинг, S3 и холодный архив синхронизированы.');
  };

  return (
    <main className="flex-1 view-enter">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-12 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl sm:text-4xl font-medium text-ink">Клиентская база (CRM)</h1>
            <p className="text-sm text-muted mt-1">
              Данные из клиентского Telegram-бота, записей YClients и чеков самозанятого.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => exportClientsToCsv(clients)}
              className="btn-secondary px-3.5 py-2 text-sm inline-flex items-center gap-2"
            >
              <Download className="w-4 h-4 text-accent" />
              <span>CSV</span>
            </button>
            <button
              type="button"
              onClick={handleBackupCheck}
              className="btn-secondary px-4 py-2 text-sm inline-flex items-center gap-2"
            >
              <HardDrive className="w-4 h-4 text-accent" />
              <span>Копии 3-2-1</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="btn-primary px-4 py-2 text-sm inline-flex items-center gap-2"
            >
              <UserPlus className="w-4 h-4" />
              <span>Добавить клиента</span>
            </button>
          </div>
        </div>

        {showAddForm && (
          <form
            onSubmit={handleAddSubmit}
            className="bg-surface border border-line rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label htmlFor="newClientName" className="block text-xs font-medium text-ink mb-1">
                Имя и фамилия
              </label>
              <input
                id="newClientName"
                type="text"
                required
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Мария Волкова"
                className="w-full px-3 py-2 rounded-lg border border-line bg-ground text-sm"
              />
            </div>
            <div>
              <label htmlFor="newClientTg" className="block text-xs font-medium text-ink mb-1">
                Telegram
              </label>
              <input
                id="newClientTg"
                type="text"
                required
                value={newTg}
                onChange={(e) => setNewTg(e.target.value)}
                placeholder="@mvolkova"
                className="w-full px-3 py-2 rounded-lg border border-line bg-ground text-sm"
              />
            </div>
            <div>
              <label htmlFor="newClientFormat" className="block text-xs font-medium text-ink mb-1">
                Формат
              </label>
              <select
                id="newClientFormat"
                value={newFormat}
                onChange={(e) => setNewFormat(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-line bg-ground text-sm"
              >
                <option value="Онлайн-доступ">Онлайн-доступ</option>
                <option value="Офлайн-группа">Офлайн-группа</option>
                <option value="Персонально">Персонально</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button type="submit" className="btn-primary px-4 py-2 text-sm flex-1">
                Сохранить
              </button>
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="btn-secondary px-3 py-2 text-sm"
              >
                Отмена
              </button>
            </div>
          </form>
        )}

        <BackupStatusStrip verifiedLabel={backupLabel} />

        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Поиск по имени, Telegram или заметке"
              className="w-full pl-10 pr-4 py-2 rounded-full border border-line bg-surface text-sm text-ink"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((f) => {
              const active = statusFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium border cursor-pointer transition-colors ${
                    active ? 'bg-accent text-white border-accent' : 'bg-surface text-ink border-line'
                  }`}
                >
                  {f.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-surface border border-line rounded-2xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-line bg-ground text-xs text-muted">
                    <th className="py-3 px-4 font-medium">Клиент</th>
                    <th className="py-3 px-4 font-medium">Статус</th>
                    <th className="py-3 px-4 font-medium">Энергия</th>
                    <th className="py-3 px-4 font-medium text-right">Оплаты</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 px-4 text-center text-sm text-muted">
                        Клиенты по запросу не найдены.
                      </td>
                    </tr>
                  ) : (
                    filtered.map((c) => {
                      const isSelected = c.id === activeClient?.id;
                      const badgeClass =
                        c.status === 'attention'
                          ? 'bg-warn-soft text-warn'
                          : c.status === 'offline'
                            ? 'bg-tint text-ink'
                            : 'bg-accent-soft text-accent';
                      return (
                        <tr
                          key={c.id}
                          onClick={() => setSelectedId(c.id)}
                          className={`border-b border-line last:border-b-0 cursor-pointer transition-colors ${
                            isSelected ? 'bg-tint' : 'hover:bg-ground'
                          }`}
                        >
                          <td className="py-3.5 px-4">
                            <div className="font-medium text-ink">{c.name}</div>
                            <div className="text-xs text-muted">{c.telegram}</div>
                          </td>
                          <td className="py-3.5 px-4">
                            <span
                              className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${badgeClass}`}
                            >
                              {c.statusLabel}
                            </span>
                          </td>
                          <td className="py-3.5 px-4 tabular text-ink">{c.lastEnergy} / 5</td>
                          <td className="py-3.5 px-4 text-right tabular font-medium text-ink">
                            {formatRub(c.totalPaid)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="lg:col-span-5">
            <ClientDetailPanel client={activeClient} />
          </div>
        </div>
      </div>
    </main>
  );
}
