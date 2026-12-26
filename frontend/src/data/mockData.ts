import type {
  BookingRecord,
  ClientProfile,
  FormatItem,
  Lesson,
  ScheduleSlot,
} from '../types/platform';

export const INITIAL_FORMATS: FormatItem[] = [
  {
    id: 'f-offline',
    title: 'Офлайн-тренировки в группе',
    rhythm: '2 раза в неделю в зале',
    desc: 'Камерные группы до 10 человек. Работа с осанкой, дыханием и суставной мобильностью под живым контролем Насти и соавтора.',
    price: 1800,
    unit: 'разовое посещение',
    actionType: 'booking',
    actionLabel: 'Выбрать слот в YClients',
  },
  {
    id: 'f-event',
    title: 'Офлайн-интенсив «Январский перезапуск»',
    rhythm: '24 января 2027, 3 часа',
    desc: 'Первая живая встреча года: двухчасовая практика в светлом зале, разбор домашнего комплекса и тёплое чаепитие с вопросами.',
    price: 4900,
    unit: 'участие',
    actionType: 'booking',
    scheduleId: 's1',
    actionLabel: 'Забронировать место',
  },
  {
    id: 'f-online',
    title: 'Онлайн-библиотека практик',
    rhythm: 'Доступ на 60 дней в кабинете',
    desc: 'Уроки по 20–30 минут на YouTube Unlisted, трекер прогресса и еженедельные чек-ины через Telegram-бот.',
    price: 2900,
    unit: 'за поток',
    actionType: 'payment',
    actionLabel: 'Оплатить доступ',
  },
  {
    id: 'f-personal',
    title: 'Персональная сессия',
    rhythm: '60 минут очно или онлайн',
    desc: 'Индивидуальная диагностика движения, подбор домашнего протокола и сопровождение в течение двух недель.',
    price: 5500,
    unit: 'сессия',
    actionType: 'booking',
    actionLabel: 'Подобрать время',
  },
];

export const INITIAL_SCHEDULE: ScheduleSlot[] = [
  {
    id: 's1',
    date: '24 янв, вс',
    time: '11:00–14:00',
    title: 'Первый офлайн-интенсив «Январский перезапуск»',
    place: 'Зал на Покровке (YClients)',
    type: 'event',
    typeLabel: 'Событие',
    price: 4900,
    seatsLeft: 3,
    seatsTotal: 12,
  },
  {
    id: 's2',
    date: '26 янв, вт',
    time: '09:30–10:45',
    title: 'Утренняя мобильность позвоночника',
    place: 'Зал на Покровке (YClients)',
    type: 'offline',
    typeLabel: 'Офлайн',
    price: 1800,
    seatsLeft: 4,
    seatsTotal: 10,
  },
  {
    id: 's3',
    date: '28 янв, чт',
    time: '19:00–20:00',
    title: 'Дыхание и снятие напряжения после рабочего дня',
    place: 'Онлайн-эфир (ссылка в боте)',
    type: 'online',
    typeLabel: 'Онлайн',
    price: 1200,
    seatsLeft: 14,
    seatsTotal: 25,
  },
  {
    id: 's4',
    date: '30 янв, сб',
    time: '10:30–11:45',
    title: 'Сила центра и мягкая растяжка',
    place: 'Зал на Покровке (YClients)',
    type: 'offline',
    typeLabel: 'Офлайн',
    price: 1800,
    seatsLeft: 2,
    seatsTotal: 10,
  },
];

export const INITIAL_LESSONS: Lesson[] = [
  {
    id: 'l1',
    title: 'Урок 1. Мягкое раскрытие грудного отдела',
    duration: '24:00',
    durationSec: 1440,
    desc: 'Коврик и спокойное дыхание. Снимаем утреннюю скованность плеч и шеи.',
    completed: true,
  },
  {
    id: 'l2',
    title: 'Урок 2. Мобильность тазобедренных суставов',
    duration: '28:00',
    durationSec: 1680,
    desc: 'Плавные перекаты и работа со стабильностью таза без резких амплитуд.',
    completed: false,
  },
  {
    id: 'l3',
    title: 'Урок 3. Диафрагмальное дыхание и опора центра',
    duration: '19:00',
    durationSec: 1140,
    desc: 'Синхронизация выдоха с глубокими мышцами живота для разгрузки поясницы.',
    completed: false,
  },
  {
    id: 'l4',
    title: 'Урок 4. Вечерняя декомпрессия после долгого сидения',
    duration: '22:00',
    durationSec: 1320,
    desc: 'Спокойная последовательность перед сном, которую удобно делать дома.',
    completed: false,
  },
];

export const INITIAL_BOOKINGS: BookingRecord[] = [
  {
    id: 'b1',
    title: 'Семь утр января: мобильность и дыхание',
    meta: 'Оплачено СБП, чек НПД № 2027-0114',
    amount: 2900,
    kind: 'payment',
  },
];

export const INITIAL_CLIENTS: ClientProfile[] = [
  {
    id: 'c1',
    name: 'Алина Соколова',
    telegram: '@alina_sok',
    status: 'active',
    statusLabel: 'Активный доступ',
    consent152: true,
    botCode: '482910',
    format: 'Онлайн-доступ',
    totalPaid: 2900,
    lastEnergy: 4,
    lessonsDone: '1 / 4',
    bookings: ['Семь утр января (онлайн)'],
    checkins: [
      {
        id: 'ch1',
        date: '26 дек, 10:15',
        energy: 4,
        body: 'Лёгкость и тепло в спине',
        note: 'Понравился темп первого урока, плечи расслабились.',
      },
    ],
    forwardedNotes: [
      {
        id: 'fn1',
        date: '25 дек',
        text: 'Просила заранее напомнить про коврик на январский интенсив.',
      },
    ],
  },
  {
    id: 'c2',
    name: 'Екатерина Морозова',
    telegram: '@katya_moroz',
    status: 'offline',
    statusLabel: 'Офлайн-запись',
    consent152: true,
    botCode: '731044',
    format: 'Офлайн-группа',
    totalPaid: 6700,
    lastEnergy: 5,
    lessonsDone: '3 / 4',
    bookings: ['Январский перезапуск (24 янв)', 'Мобильность (26 янв)'],
    checkins: [
      {
        id: 'ch2',
        date: '25 дек, 20:40',
        energy: 5,
        body: 'Ровное спокойное состояние',
        note: 'Сделала вечернюю практику перед сном.',
      },
    ],
    forwardedNotes: [],
  },
  {
    id: 'c3',
    name: 'Дарья Лебедева',
    telegram: '@daria_leb',
    status: 'attention',
    statusLabel: 'Нужен контакт',
    consent152: true,
    botCode: '195820',
    format: 'Персонально',
    totalPaid: 5500,
    lastEnergy: 2,
    lessonsDone: '1 / 4',
    bookings: ['Персональная сессия (завершена)'],
    checkins: [
      {
        id: 'ch3',
        date: '24 дек, 18:10',
        energy: 2,
        body: 'Тянуло поясницу, нужен мягкий вариант',
        note: 'После перелёта чувствую зажим справа.',
      },
    ],
    forwardedNotes: [
      {
        id: 'fn2',
        date: '24 дек',
        text: 'Отправить адаптированный комплекс на разгрузку поясницы.',
      },
    ],
  },
  {
    id: 'c4',
    name: 'Ольга Чернова',
    telegram: '@olga_ch',
    status: 'active',
    statusLabel: 'Активный доступ',
    consent152: true,
    botCode: '604192',
    format: 'Онлайн-доступ',
    totalPaid: 4700,
    lastEnergy: 4,
    lessonsDone: '2 / 4',
    bookings: ['Семь утр января (онлайн)', 'Сила центра (30 янв)'],
    checkins: [
      {
        id: 'ch4',
        date: '25 дек, 09:05',
        energy: 4,
        body: 'Лёгкость и тепло в спине',
        note: 'Удобно заниматься утром до созвонов.',
      },
    ],
    forwardedNotes: [],
  },
];

export const FAQ_ITEMS = [
  {
    id: 'q1',
    question: 'Как работает вход в закрытый кабинет без пароля?',
    answer:
      'Вы запускаете клиентский Telegram-бот проекта, подтверждаете согласие на обработку данных по 152-ФЗ и получаете одноразовый 6-значный код. Бот не читает ваши личные переписки — он работает только с вашими записями и чек-инами.',
  },
  {
    id: 'q2',
    question: 'Как проходит оплата и где получить чек?',
    answer:
      'Онлайн-проекты и абонементы оплачиваются по СБП или российской картой. Официальный чек самозанятого («Мой налог») автоматически приходит на указанную почту и сохраняется в разделе «Мои записи и чеки».',
  },
  {
    id: 'q3',
    question: 'Можно ли перенести офлайн-занятие?',
    answer:
      'Да, перенос или отмена доступны за 12 часов до начала занятия через YClients или по кнопке в Telegram-боте — место освободится для другого участника, а оплата сохранится на балансе.',
  },
  {
    id: 'q4',
    question: 'Что нужно для домашних онлайн-уроков?',
    answer:
      'Достаточно коврика и 20–30 минут спокойного времени. Все видеоуроки размещены на YouTube по закрытым ссылкам (Unlisted) внутри кабинета и открываются с телефона или ноутбука.',
  },
];
