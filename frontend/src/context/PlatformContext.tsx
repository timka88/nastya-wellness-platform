import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_CLIENTS,
  INITIAL_FORMATS,
  INITIAL_LESSONS,
  INITIAL_SCHEDULE,
} from '../data/mockData';
import {
  generateBotCode,
  loadPersistedState,
  savePersistedState,
} from '../services/api';
import type {
  AppMode,
  BookingRecord,
  ClientProfile,
  DrawerState,
  FormatItem,
  Lesson,
  ScheduleSlot,
  ToastMessage,
} from '../types/platform';

interface PersistedSlice {
  schedule: ScheduleSlot[];
  lessons: Lesson[];
  bookings: BookingRecord[];
  clients: ClientProfile[];
  isCabinetAuth: boolean;
  currentUserName: string;
  currentUserTelegram: string;
}

interface PlatformContextValue {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  formats: FormatItem[];
  schedule: ScheduleSlot[];
  lessons: Lesson[];
  bookings: BookingRecord[];
  clients: ClientProfile[];
  isCabinetAuth: boolean;
  currentUserName: string;
  currentUserTelegram: string;
  activeBotCode: string;
  drawer: DrawerState;
  toasts: ToastMessage[];
  openDrawer: (mode: 'booking' | 'payment', scheduleId?: string) => void;
  closeDrawer: () => void;
  notify: (title: string, subtitle?: string) => void;
  requestNewBotCode: () => string;
  loginCabinet: (name: string) => void;
  logoutCabinet: () => void;
  toggleLessonComplete: (lessonId: string) => void;
  submitCheckin: (energy: number, body: string, note: string) => void;
  confirmBooking: (slotId: string, name: string, telegram: string) => void;
  confirmPayment: (method: string, email: string) => void;
  addClient: (name: string, telegram: string, format: string) => string;
  regenerateClientCode: (clientId: string) => void;
  addForwardedNote: (clientId: string, text: string) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const DEFAULT_PERSISTED: PersistedSlice = {
  schedule: INITIAL_SCHEDULE,
  lessons: INITIAL_LESSONS,
  bookings: INITIAL_BOOKINGS,
  clients: INITIAL_CLIENTS,
  isCabinetAuth: false,
  currentUserName: 'Алина Соколова',
  currentUserTelegram: '@alina_sok',
};

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedSlice>(() =>
    loadPersistedState(DEFAULT_PERSISTED)
  );
  const [mode, setModeState] = useState<AppMode>('site');
  const [activeBotCode, setActiveBotCode] = useState('482910');
  const [drawer, setDrawer] = useState<DrawerState>({ open: false, mode: 'booking' });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    savePersistedState(persisted);
  }, [persisted]);

  const setMode = (next: AppMode) => {
    setModeState(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  };

  const notify = (title: string, subtitle?: string) => {
    const id = `t-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, subtitle }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3800);
  };

  const openDrawer = (drawerMode: 'booking' | 'payment', scheduleId?: string) => {
    setDrawer({ open: true, mode: drawerMode, scheduleId });
  };

  const closeDrawer = () => {
    setDrawer((prev) => ({ ...prev, open: false }));
  };

  const requestNewBotCode = () => {
    const code = generateBotCode();
    setActiveBotCode(code);
    notify('Код отправлен в Telegram', `Одноразовый код: ${code}`);
    return code;
  };

  const loginCabinet = (name: string) => {
    setPersisted((prev) => ({
      ...prev,
      isCabinetAuth: true,
      currentUserName: name.trim() || prev.currentUserName,
    }));
    notify('Вход выполнен', 'Закрытый кабинет и видеоуроки открыты.');
  };

  const logoutCabinet = () => {
    setPersisted((prev) => ({ ...prev, isCabinetAuth: false }));
  };

  const toggleLessonComplete = (lessonId: string) => {
    setPersisted((prev) => {
      const updatedLessons = prev.lessons.map((l) =>
        l.id === lessonId ? { ...l, completed: !l.completed } : l
      );
      const done = updatedLessons.filter((l) => l.completed).length;
      const updatedClients = prev.clients.map((c) =>
        c.id === 'c1' ? { ...c, lessonsDone: `${done} / ${updatedLessons.length}` } : c
      );
      return { ...prev, lessons: updatedLessons, clients: updatedClients };
    });
  };

  const submitCheckin = (energy: number, body: string, note: string) => {
    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');

    setPersisted((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => {
        if (c.id !== 'c1') return c;
        return {
          ...c,
          lastEnergy: energy,
          status: energy <= 2 ? 'attention' : c.status,
          statusLabel: energy <= 2 ? 'Нужен контакт' : c.statusLabel,
          checkins: [
            {
              id: `ch-${Date.now()}`,
              date: `Сегодня, ${hh}:${mm}`,
              energy,
              body,
              note: note.trim(),
            },
            ...c.checkins,
          ],
        };
      }),
    }));
    notify('Чек-ин сохранён', 'Данные сразу обновились в CRM-карточке клиента.');
  };

  const confirmBooking = (slotId: string, name: string, telegram: string) => {
    const slot = persisted.schedule.find((s) => s.id === slotId);
    if (!slot || slot.seatsLeft <= 0) return;

    setPersisted((prev) => ({
      ...prev,
      currentUserName: name.trim() || prev.currentUserName,
      currentUserTelegram: telegram.trim() || prev.currentUserTelegram,
      schedule: prev.schedule.map((s) =>
        s.id === slotId ? { ...s, seatsLeft: Math.max(0, s.seatsLeft - 1) } : s
      ),
      bookings: [
        {
          id: `b-${Date.now()}`,
          title: slot.title,
          meta: `${slot.date}, ${slot.time} — YClients`,
          amount: slot.price,
          kind: 'booking',
        },
        ...prev.bookings,
      ],
      clients: prev.clients.map((c) =>
        c.id === 'c1'
          ? {
              ...c,
              totalPaid: c.totalPaid + slot.price,
              bookings: [`${slot.title} (${slot.date})`, ...c.bookings],
            }
          : c
      ),
    }));
    closeDrawer();
    notify('Запись подтверждена', `${slot.title} (${slot.date}). Данные добавлены в Кабинет и CRM.`);
  };

  const confirmPayment = (method: string, email: string) => {
    const receiptNum = `2027-${Math.floor(1000 + Math.random() * 9000)}`;
    setPersisted((prev) => ({
      ...prev,
      isCabinetAuth: true,
      bookings: [
        {
          id: `p-${Date.now()}`,
          title: 'Семь утр января: мобильность и дыхание',
          meta: `Оплачено (${method}), чек НПД № ${receiptNum} на ${email}`,
          amount: 2900,
          kind: 'payment',
        },
        ...prev.bookings,
      ],
      clients: prev.clients.map((c) =>
        c.id === 'c1'
          ? {
              ...c,
              totalPaid: c.totalPaid + 2900,
              status: 'active',
              statusLabel: 'Активный доступ',
            }
          : c
      ),
    }));
    closeDrawer();
    setMode('cabinet');
    notify('Оплата прошла успешно', `Чек НПД № ${receiptNum} сформирован. Доступ открыт.`);
  };

  const addClient = (name: string, telegram: string, format: string) => {
    const id = `c-${Date.now()}`;
    const cleanTg = telegram.startsWith('@') ? telegram : `@${telegram}`;
    const newClient: ClientProfile = {
      id,
      name: name.trim(),
      telegram: cleanTg,
      status: format === 'Офлайн-группа' ? 'offline' : 'active',
      statusLabel: format === 'Офлайн-группа' ? 'Офлайн-запись' : 'Активный доступ',
      consent152: true,
      botCode: generateBotCode(),
      format,
      totalPaid: 0,
      lastEnergy: 4,
      lessonsDone: `0 / ${persisted.lessons.length}`,
      bookings: [format],
      checkins: [],
      forwardedNotes: [],
    };
    setPersisted((prev) => ({ ...prev, clients: [newClient, ...prev.clients] }));
    notify('Клиент добавлен', `${newClient.name} в базе CRM.`);
    return id;
  };

  const regenerateClientCode = (clientId: string) => {
    const fresh = generateBotCode();
    let targetName = '';
    setPersisted((prev) => ({
      ...prev,
      clients: prev.clients.map((c) => {
        if (c.id !== clientId) return c;
        targetName = c.name;
        return { ...c, botCode: fresh };
      }),
    }));
    notify('Новый код создан', `Код ${fresh} для ${targetName || 'клиента'} готов к отправке в бот.`);
  };

  const addForwardedNote = (clientId: string, text: string) => {
    if (!text.trim()) return;
    setPersisted((prev) => ({
      ...prev,
      clients: prev.clients.map((c) =>
        c.id === clientId
          ? {
              ...c,
              forwardedNotes: [
                { id: `fn-${Date.now()}`, date: 'Сегодня', text: text.trim() },
                ...c.forwardedNotes,
              ],
            }
          : c
      ),
    }));
    notify('Заметка добавлена', 'Сохранено в карточке клиента.');
  };

  return (
    <PlatformContext.Provider
      value={{
        mode,
        setMode,
        formats: INITIAL_FORMATS,
        schedule: persisted.schedule,
        lessons: persisted.lessons,
        bookings: persisted.bookings,
        clients: persisted.clients,
        isCabinetAuth: persisted.isCabinetAuth,
        currentUserName: persisted.currentUserName,
        currentUserTelegram: persisted.currentUserTelegram,
        activeBotCode,
        drawer,
        toasts,
        openDrawer,
        closeDrawer,
        notify,
        requestNewBotCode,
        loginCabinet,
        logoutCabinet,
        toggleLessonComplete,
        submitCheckin,
        confirmBooking,
        confirmPayment,
        addClient,
        regenerateClientCode,
        addForwardedNote,
      }}
    >
      {children}
    </PlatformContext.Provider>
  );
}

export function usePlatform() {
  const ctx = useContext(PlatformContext);
  if (!ctx) throw new Error('usePlatform must be used within PlatformProvider');
  return ctx;
}
