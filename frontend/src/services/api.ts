import type { ClientProfile } from '../types/platform';

const STORAGE_KEY = 'nastya_wellness_mvp_v1';
const IS_LOCAL_HOST =
  typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
const FALLBACK_API = IS_LOCAL_HOST
  ? `${window.location.protocol}//${window.location.hostname}:8000`
  : '';
export const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || FALLBACK_API).replace(/\/$/, '');

export async function apiRequest<T>(
  path: string,
  options?: RequestInit,
  authToken?: string
): Promise<T | null> {
  if (!API_BASE_URL) return null;
  try {
    const authHeader: Record<string, string> = authToken
      ? { Authorization: `Bearer ${authToken}` }
      : {};
    const res = await fetch(`${API_BASE_URL}${path}`, {
      headers: { 'Content-Type': 'application/json', ...authHeader, ...(options?.headers || {}) },
      ...options,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

export function formatRub(amount: number): string {
  return `${amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} ₽`;
}

export function formatTime(sec: number): string {
  const m = Math.floor(sec / 60).toString().padStart(2, '0');
  const s = Math.floor(sec % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

export function generateBotCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

export function loadPersistedState<T>(fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    return { ...fallback, ...JSON.parse(raw) };
  } catch {
    return fallback;
  }
}

export function savePersistedState<T>(data: T): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Storage quota or private mode
  }
}

export function exportClientsToCsv(clients: ClientProfile[]): void {
  const headers = ['Имя', 'Telegram', 'Статус', 'Формат', '152-ФЗ', 'Уроки', 'Энергия', 'Оплаты (₽)'];
  const rows = clients.map((c) => [
    c.name,
    c.telegram,
    c.statusLabel,
    c.format,
    c.consent152 ? 'Да' : 'Нет',
    c.lessonsDone,
    `${c.lastEnergy}/5`,
    c.totalPaid.toString(),
  ]);
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(','))
    .join('\n');

  const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `nastya-crm-clients-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
}
