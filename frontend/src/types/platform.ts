export type AppMode = 'site' | 'cabinet' | 'crm';

export type UserRole = 'guest' | 'client' | 'admin';

export type ScheduleType = 'offline' | 'online' | 'event';

export type ClientStatus = 'active' | 'offline' | 'attention';

export interface FormatItem {
  id: string;
  title: string;
  rhythm: string;
  desc: string;
  price: number;
  unit: string;
  actionType: 'booking' | 'payment';
  scheduleId?: string;
  actionLabel: string;
}

export interface ScheduleSlot {
  id: string;
  date: string;
  time: string;
  title: string;
  place: string;
  type: ScheduleType;
  typeLabel: string;
  price: number;
  seatsLeft: number;
  seatsTotal: number;
}

export interface Lesson {
  id: string;
  title: string;
  duration: string;
  durationSec: number;
  desc: string;
  completed: boolean;
  /** Если задан реальный ID ролика YouTube Unlisted, плеер покажет встроенный iframe */
  youtubeId?: string;
}

export interface BookingRecord {
  id: string;
  title: string;
  meta: string;
  amount: number;
  kind: 'booking' | 'payment';
}

export interface CheckinEntry {
  id: string;
  date: string;
  energy: number;
  body: string;
  note: string;
}

export interface ForwardedNote {
  id: string;
  date: string;
  text: string;
}

export interface ClientProfile {
  id: string;
  name: string;
  telegram: string;
  role?: 'admin' | 'client';
  status: ClientStatus;
  statusLabel: string;
  consent152: boolean;
  botCode: string;
  format: string;
  totalPaid: number;
  lastEnergy: number;
  lessonsDone: string;
  bookings: string[];
  checkins: CheckinEntry[];
  forwardedNotes: ForwardedNote[];
}

export interface ToastMessage {
  id: string;
  title: string;
  subtitle?: string;
}

export interface DrawerState {
  open: boolean;
  mode: 'booking' | 'payment';
  scheduleId?: string;
}
