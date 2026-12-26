import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_BOOKINGS,
  INITIAL_FORMATS,
  INITIAL_LESSONS,
  INITIAL_SCHEDULE,
} from '../data/mockData';
import {
  apiRequest,
  generateBotCode,
  loadPersistedState,
  savePersistedState,
} from '../services/api';
import type {
  AppMode,
  BookingRecord,
  CheckinEntry,
  ClientProfile,
  DrawerState,
  FormatItem,
  Lesson,
  ScheduleSlot,
  ToastMessage,
  UserRole,
} from '../types/platform';

interface PersistedSlice {
  schedule: ScheduleSlot[];
  lessons: Lesson[];
  bookings: BookingRecord[];
  cabinetCheckins: CheckinEntry[];
  clients: ClientProfile[];
  isCabinetAuth: boolean;
  currentClientId: number | null;
  currentUserName: string;
  currentUserTelegram: string;
  currentUserRole: UserRole;
  sessionToken: string;
  telegramLinked: boolean;
}

interface TelegramLoginStart {
  token: string;
  botUsername: string;
}

interface PlatformContextValue {
  mode: AppMode;
  setMode: (mode: AppMode) => void;
  apiConnected: boolean;
  isAdmin: boolean;
  currentUserRole: UserRole;
  telegramLinked: boolean;
  formats: FormatItem[];
  schedule: ScheduleSlot[];
  lessons: Lesson[];
  bookings: BookingRecord[];
  cabinetCheckins: CheckinEntry[];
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
  refreshNow: () => Promise<void>;
  requestNewBotCode: () => string;
  startTelegramLogin: () => Promise<TelegramLoginStart | null>;
  pollTelegramLogin: (token: string) => Promise<boolean>;
  loginCabinet: (name: string, code?: string) => Promise<boolean>;
  logoutCabinet: () => void;
  toggleLessonComplete: (lessonId: string) => void;
  submitCheckin: (energy: number, body: string, note: string) => void;
  confirmBooking: (slotId: string, name: string, telegram: string) => void;
  confirmPayment: (method: string, email: string) => void;
  addClient: (name: string, telegram: string, format: string) => Promise<string>;
  updateClientRole: (clientId: string, role: 'admin' | 'client') => Promise<void>;
  regenerateClientCode: (clientId: string) => void;
  addForwardedNote: (clientId: string, text: string) => void;
}

const PlatformContext = createContext<PlatformContextValue | null>(null);

const DEFAULT_PERSISTED: PersistedSlice = {
  schedule: INITIAL_SCHEDULE,
  lessons: INITIAL_LESSONS,
  bookings: INITIAL_BOOKINGS,
  cabinetCheckins: [],
  clients: [],
  isCabinetAuth: false,
  currentClientId: null,
  currentUserName: '',
  currentUserTelegram: '',
  currentUserRole: 'guest',
  sessionToken: '',
  telegramLinked: false,
};

export function PlatformProvider({ children }: { children: React.ReactNode }) {
  const [persisted, setPersisted] = useState<PersistedSlice>(() =>
    loadPersistedState(DEFAULT_PERSISTED)
  );
  const [apiConnected, setApiConnected] = useState(false);
  const [mode, setModeState] = useState<AppMode>('site');
  const [activeBotCode, setActiveBotCode] = useState('482910');
  const [drawer, setDrawer] = useState<DrawerState>({ open: false, mode: 'booking' });
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isAdmin = persisted.isCabinetAuth && persisted.currentUserRole === 'admin';

  const syncPublicFromBackend = useCallback(async () => {
    const remoteSchedule = await apiRequest<ScheduleSlot[]>('/api/schedule');
    if (remoteSchedule) {
      setApiConnected(true);
      setPersisted((prev) => ({ ...prev, schedule: remoteSchedule }));
    }
  }, []);

  const syncCrmFromBackend = useCallback(async (tokenOverride?: string) => {
    const token = tokenOverride ?? persisted.sessionToken;
    if (!token) return;
    const remoteClients = await apiRequest<ClientProfile[]>('/api/crm/clients', undefined, token);
    if (remoteClients) {
      setApiConnected(true);
      setPersisted((prev) => ({
        ...prev,
        clients: remoteClients.map((c) => ({ ...c, id: String(c.id) })),
      }));
    }
  }, [persisted.sessionToken]);

  const syncCabinetFromBackend = useCallback(async (clientId: number) => {
    const cab = await apiRequest<{
      client: {
        id: number;
        name: string;
        telegram: string;
        role?: 'admin' | 'client';
        telegramLinked?: boolean;
      };
      lessons: Lesson[];
      bookings: BookingRecord[];
      checkins?: CheckinEntry[];
    }>(`/api/cabinet/${clientId}`);
    if (cab) {
      setApiConnected(true);
      setPersisted((prev) => ({
        ...prev,
        lessons: cab.lessons,
        bookings: cab.bookings.map((b) => ({ ...b, id: String(b.id) })),
        cabinetCheckins: (cab.checkins || []).map((ch) => ({ ...ch, id: String(ch.id) })),
        currentUserName: cab.client.name,
        currentUserTelegram: cab.client.telegram,
        currentUserRole: cab.client.role || prev.currentUserRole || 'client',
        telegramLinked: Boolean(cab.client.telegramLinked),
      }));
    }
  }, []);

  const refreshNow = useCallback(async () => {
    await syncPublicFromBackend();
    if (persisted.currentClientId) {
      await syncCabinetFromBackend(persisted.currentClientId);
    }
    if (isAdmin) {
      await syncCrmFromBackend();
    }
  }, [syncPublicFromBackend, syncCabinetFromBackend, syncCrmFromBackend, persisted.currentClientId, isAdmin]);

  useEffect(() => {
    void syncPublicFromBackend();
  }, [syncPublicFromBackend]);

  useEffect(() => {
    if (isAdmin) {
      void syncCrmFromBackend();
    }
  }, [isAdmin, syncCrmFromBackend]);

  // Если права администратора сняты или выполнен выход — уводим с вкладки CRM
  useEffect(() => {
    if (mode === 'crm' && !isAdmin) {
      setModeState('site');
    }
  }, [mode, isAdmin]);

  // Автосинхронизация между Telegram-ботом и ЛК/CRM каждые 4 секунды
  useEffect(() => {
    if (mode !== 'cabinet' && mode !== 'crm') return;
    if (mode === 'cabinet' && !persisted.currentClientId) return;
    if (mode === 'crm' && !isAdmin) return;

    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      if (mode === 'cabinet' && persisted.currentClientId) {
        void syncCabinetFromBackend(persisted.currentClientId);
      } else if (mode === 'crm' && isAdmin) {
        void syncCrmFromBackend();
      }
    }, 4000);

    return () => window.clearInterval(timer);
  }, [mode, persisted.currentClientId, isAdmin, syncCabinetFromBackend, syncCrmFromBackend]);

  useEffect(() => {
    savePersistedState(persisted);
  }, [persisted]);

  const notify = (title: string, subtitle?: string) => {
    const id = `t-${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, title, subtitle }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 4200);
  };

  const setMode = (next: AppMode) => {
    if (next === 'crm' && !isAdmin) {
      notify('Доступ закрыт', 'Раздел CRM доступен только администраторам (Настя и соавтор).');
      return;
    }
    setModeState(next);
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
    if (next === 'site') {
      void syncPublicFromBackend();
    }
    if (next === 'crm' && isAdmin) {
      void syncCrmFromBackend();
    }
    if (next === 'cabinet' && persisted.currentClientId) {
      void syncCabinetFromBackend(persisted.currentClientId);
    }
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
    notify('Код доступа', `Нажми «Получить 6-значный код входа» в Telegram-боте.`);
    return code;
  };

  const startTelegramLogin = async (): Promise<TelegramLoginStart | null> => {
    const res = await apiRequest<{ token: string; bot_username: string }>('/api/auth/telegram-session', {
      method: 'POST',
    });
    if (!res) {
      notify('Бэкенд недоступен', 'Запусти start.command, чтобы работал вход через Telegram.');
      return null;
    }
    setApiConnected(true);
    return { token: res.token, botUsername: res.bot_username };
  };

  const pollTelegramLogin = async (token: string): Promise<boolean> => {
    const res = await apiRequest<{
      status: 'pending' | 'confirmed';
      session_token?: string;
      client?: { id: number; name: string; telegram: string; role?: 'admin' | 'client' };
    }>(`/api/auth/telegram-session/${token}`);

    if (res?.status === 'confirmed' && res.client) {
      const role: UserRole = res.client.role === 'admin' ? 'admin' : 'client';
      const sessionToken = res.session_token || '';
      setApiConnected(true);
      setPersisted((prev) => ({
        ...prev,
        isCabinetAuth: true,
        currentClientId: res.client!.id,
        currentUserName: res.client!.name,
        currentUserTelegram: res.client!.telegram,
        currentUserRole: role,
        sessionToken,
        telegramLinked: true,
      }));
      await syncCabinetFromBackend(res.client.id);
      if (role === 'admin' && sessionToken) {
        await syncCrmFromBackend(sessionToken);
      }
      notify(
        role === 'admin' ? 'Вход администратора выполнен' : 'Вход через Telegram выполнен',
        role === 'admin'
          ? `Открыт доступ к кабинету и CRM (${res.client.telegram}).`
          : `Синхронизация с ${res.client.telegram} активна.`
      );
      return true;
    }
    return false;
  };

  const loginCabinet = async (name: string, code?: string): Promise<boolean> => {
    if (code) {
      const res = await apiRequest<{
        authenticated: boolean;
        session_token?: string;
        client: { id: number; name: string; telegram: string; role?: 'admin' | 'client' };
      }>('/api/auth/verify', {
        method: 'POST',
        body: JSON.stringify({ code: code.trim(), consent_152fz: true }),
      });
      if (res?.authenticated) {
        const role: UserRole = res.client.role === 'admin' ? 'admin' : 'client';
        const sessionToken = res.session_token || '';
        setApiConnected(true);
        setPersisted((prev) => ({
          ...prev,
          isCabinetAuth: true,
          currentClientId: res.client.id,
          currentUserName: name.trim() || res.client.name,
          currentUserTelegram: res.client.telegram,
          currentUserRole: role,
          sessionToken,
        }));
        await syncCabinetFromBackend(res.client.id);
        if (role === 'admin' && sessionToken) {
          await syncCrmFromBackend(sessionToken);
        }
        notify(
          role === 'admin' ? 'Вход администратора выполнен' : 'Вход выполнен',
          role === 'admin'
            ? 'Открыт доступ ко всем разделам, включая CRM.'
            : 'Закрытый кабинет синхронизирован с базой данных.'
        );
        return true;
      }
      if (apiConnected) {
        notify('Код не найден', 'Проверь 6-значный код из Telegram-бота.');
        return false;
      }
    }

    setPersisted((prev) => ({
      ...prev,
      isCabinetAuth: true,
      currentUserName: name.trim() || 'Гость',
      currentUserRole: 'client',
      sessionToken: '',
      clients: [],
    }));
    notify('Вход выполнен', 'Закрытый кабинет и видеоуроки открыты.');
    return true;
  };

  const logoutCabinet = () => {
    setPersisted((prev) => ({
      ...prev,
      isCabinetAuth: false,
      currentClientId: null,
      currentUserRole: 'guest',
      sessionToken: '',
      clients: [],
      telegramLinked: false,
    }));
    setModeState((prev) => (prev === 'crm' ? 'site' : prev));
  };

  const toggleLessonComplete = (lessonId: string) => {
    if (persisted.currentClientId) {
      void apiRequest(`/api/cabinet/${persisted.currentClientId}/lessons/${lessonId}/toggle`, {
        method: 'POST',
      }).then(() => {
        if (persisted.currentClientId) void syncCabinetFromBackend(persisted.currentClientId);
        if (isAdmin) void syncCrmFromBackend();
      });
    }
    setPersisted((prev) => {
      const updatedLessons = prev.lessons.map((l) =>
        l.id === lessonId ? { ...l, completed: !l.completed } : l
      );
      const done = updatedLessons.filter((l) => l.completed).length;
      const updatedClients = prev.clients.map((c) =>
        String(c.id) === String(prev.currentClientId || '1')
          ? { ...c, lessonsDone: `${done} / ${updatedLessons.length}` }
          : c
      );
      return { ...prev, lessons: updatedLessons, clients: updatedClients };
    });
  };

  const submitCheckin = (energy: number, body: string, note: string) => {
    const clientId = persisted.currentClientId || 1;
    void apiRequest('/api/cabinet/checkins', {
      method: 'POST',
      body: JSON.stringify({
        client_id: clientId,
        energy,
        body_state: body,
        note: note.trim(),
      }),
    }).then((res) => {
      if (res) {
        if (persisted.currentClientId) void syncCabinetFromBackend(persisted.currentClientId);
        if (isAdmin) void syncCrmFromBackend();
      }
    });

    const now = new Date();
    const hh = now.getHours().toString().padStart(2, '0');
    const mm = now.getMinutes().toString().padStart(2, '0');
    const newEntry: CheckinEntry = {
      id: `ch-${Date.now()}`,
      date: `Сегодня, ${hh}:${mm}`,
      energy,
      body,
      note: note.trim(),
    };
    setPersisted((prev) => ({
      ...prev,
      cabinetCheckins: [newEntry, ...prev.cabinetCheckins],
      clients: prev.clients.map((c) => {
        if (String(c.id) !== String(clientId)) return c;
        return {
          ...c,
          lastEnergy: energy,
          status: energy <= 2 ? 'attention' : c.status,
          statusLabel: energy <= 2 ? 'Нужен контакт' : c.statusLabel,
          checkins: [newEntry, ...c.checkins],
        };
      }),
    }));
    notify('Чек-ин сохранён', 'Данные синхронизированы с Telegram-ботом.');
  };

  const confirmBooking = (slotId: string, name: string, telegram: string) => {
    const slot = persisted.schedule.find((s) => s.id === slotId);
    if (!slot || slot.seatsLeft <= 0) return;

    void apiRequest<{
      status: string;
      client_id: number;
      seats_left: number;
      notified_telegram: boolean;
    }>('/api/bookings', {
      method: 'POST',
      body: JSON.stringify({
        slot_id: slotId,
        name: name.trim(),
        telegram: telegram.trim(),
        consent_152fz: true,
      }),
    }).then((res) => {
      if (res) {
        setApiConnected(true);
        void syncPublicFromBackend();
        if (isAdmin) void syncCrmFromBackend();
        if (persisted.currentClientId) void syncCabinetFromBackend(persisted.currentClientId);
        const tgNote = res.notified_telegram
          ? 'Подтверждение отправлено в Telegram!'
          : 'Запись сохранена в базе. Войди через Telegram-бот, чтобы получать уведомления.';
        notify('Запись подтверждена', tgNote);
      } else {
        notify('Запись подтверждена (локально)', `${slot.title} (${slot.date}).`);
      }
    });

    setPersisted((prev) => ({
      ...prev,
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
    }));
    closeDrawer();
  };

  const confirmPayment = (method: string, email: string) => {
    const cleanName = persisted.currentUserName || 'Новый участник';
    const cleanTg = persisted.currentUserTelegram || `@user_${Math.floor(1000 + Math.random() * 9000)}`;

    void apiRequest<{
      receipt_number: string;
      access_code: string;
      client_id: number;
      notified_telegram: boolean;
    }>('/api/payments/self-employed', {
      method: 'POST',
      body: JSON.stringify({
        name: cleanName,
        telegram: cleanTg,
        email,
        method,
      }),
    }).then(async (res) => {
      if (res) {
        setApiConnected(true);
        setActiveBotCode(res.access_code);
        setPersisted((prev) => ({
          ...prev,
          isCabinetAuth: true,
          currentClientId: res.client_id,
          currentUserRole: prev.currentUserRole === 'admin' ? 'admin' : 'client',
        }));
        await syncPublicFromBackend();
        await syncCabinetFromBackend(res.client_id);
        if (isAdmin) await syncCrmFromBackend();
        notify(
          'Оплата сохранена в базе',
          `Чек НПД № ${res.receipt_number}. Код доступа: ${res.access_code}${
            res.notified_telegram ? ' (отправлен в Telegram)' : ''
          }`
        );
      } else {
        notify('Оплата прошла успешно', 'Доступ к закрытому кабинету открыт.');
      }
    });

    closeDrawer();
    setMode('cabinet');
  };

  const addClient = async (name: string, telegram: string, format: string): Promise<string> => {
    if (!isAdmin) return '';
    const res = await apiRequest<ClientProfile>(
      '/api/crm/clients',
      {
        method: 'POST',
        body: JSON.stringify({ name: name.trim(), telegram: telegram.trim(), format }),
      },
      persisted.sessionToken
    );
    if (res) {
      await syncCrmFromBackend();
      notify('Клиент добавлен в базу', `${res.name} сохранён в CRM.`);
      return String(res.id);
    }

    notify('Не удалось добавить клиента', 'Проверь подключение к серверу и права администратора.');
    return '';
  };

  const updateClientRole = async (clientId: string, role: 'admin' | 'client'): Promise<void> => {
    if (!isAdmin) return;
    const res = await apiRequest<{ client_id: number; role: 'admin' | 'client' }>(
      `/api/crm/clients/${clientId}/role`,
      {
        method: 'POST',
        body: JSON.stringify({ role }),
      },
      persisted.sessionToken
    );
    if (res) {
      await syncCrmFromBackend();
      notify(
        'Роль обновлена',
        res.role === 'admin'
          ? 'Пользователю выдан доступ администратора (CRM + все разделы).'
          : 'Права администратора сняты — остался обычный доступ клиента.'
      );
    }
  };

  const regenerateClientCode = (clientId: string) => {
    if (!isAdmin) return;
    void apiRequest<{ client_id: number; botCode: string }>(
      `/api/crm/clients/${clientId}/regenerate-code`,
      { method: 'POST' },
      persisted.sessionToken
    ).then((res) => {
      if (res) {
        void syncCrmFromBackend();
        notify('Новый код сохранён', `Код ${res.botCode} обновлён в базе.`);
      }
    });
  };

  const addForwardedNote = (clientId: string, text: string) => {
    if (!isAdmin || !text.trim()) return;
    void apiRequest(
      `/api/crm/clients/${clientId}/notes`,
      {
        method: 'POST',
        body: JSON.stringify({ text: text.trim() }),
      },
      persisted.sessionToken
    ).then((res) => {
      if (res) void syncCrmFromBackend();
    });
    setPersisted((prev) => ({
      ...prev,
      clients: prev.clients.map((c) =>
        String(c.id) === String(clientId)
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
        apiConnected,
        isAdmin,
        currentUserRole: persisted.currentUserRole,
        telegramLinked: persisted.telegramLinked,
        formats: INITIAL_FORMATS,
        schedule: persisted.schedule,
        lessons: persisted.lessons,
        bookings: persisted.bookings,
        cabinetCheckins: persisted.cabinetCheckins,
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
        refreshNow,
        requestNewBotCode,
        startTelegramLogin,
        pollTelegramLogin,
        loginCabinet,
        logoutCabinet,
        toggleLessonComplete,
        submitCheckin,
        confirmBooking,
        confirmPayment,
        addClient,
        updateClientRole,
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
