export type LogLine = {
  id: string;
  text: string;
};

type Shared = {
  id: string;
  prompt: string;
  hint: string;
  praise: string;
};

export type RoboChallenge =
  | (Shared & { kind: 'choice'; options: LogLine[]; correctId: string })
  | (Shared & { kind: 'order'; steps: LogLine[] });

export const ROBO_CHALLENGES: RoboChallenge[] = [
  {
    kind: 'order',
    id: 'obby',
    prompt: 'Собери обби по порядку. Вы с другом бежите вместе.',
    steps: [
      { id: 'start', text: 'Встать на старт' },
      { id: 'jump', text: 'Прыгать по платформам' },
      { id: 'check', text: 'Коснуться чекпоинта' },
      { id: 'finish', text: 'Добежать до финиша' },
    ],
    hint: 'Сначала старт. Финиш — самый последний шаг.',
    praise: 'Обби пройден. Друг уже машет с финиша.',
  },
  {
    kind: 'choice',
    id: 'avatar',
    prompt: 'Хочется новую причёску аватара. Куда нажать?',
    options: [
      { id: 'hair', text: 'В редактор аватара, раздел волос' },
      { id: 'mute', text: 'Выключить звук игры' },
      { id: 'board', text: 'Открыть таблицу лидеров' },
    ],
    correctId: 'hair',
    hint: 'Причёска живёт у аватара, не в звуке.',
    praise: 'Новая причёска села. Аватар доволен.',
  },
  {
    kind: 'choice',
    id: 'pass',
    prompt: 'Дверь с короной и ценником. Что это?',
    options: [
      { id: 'free', text: 'Обычный бесплатный проход' },
      { id: 'pass', text: 'Геймпасс: проход за робуксы' },
      { id: 'bug', text: 'Дырка в карте' },
    ],
    correctId: 'pass',
    hint: 'Ценник и корона — это не бесплатная дверь.',
    praise: 'Верно. Геймпасс покупают, бесплатную дверь просто открывают.',
  },
  {
    kind: 'choice',
    id: 'free-item',
    prompt: 'На витрине две вещи. Какая достанется без робуксов?',
    options: [
      { id: 'free', text: 'Серая кепка с биркой Free' },
      { id: 'paid', text: 'Золотые крылья с ценником' },
      { id: 'pass', text: 'Ключ от платной двери' },
    ],
    correctId: 'free',
    hint: 'Ищи слово Free. Ценник просит робуксы.',
    praise: 'Кепка твоя. Крылья пусть подождут.',
  },
  {
    kind: 'order',
    id: 'build',
    prompt: 'Вы строите домик. Расставь шаги по порядку.',
    steps: [
      { id: 'floor', text: 'Положить пол' },
      { id: 'walls', text: 'Поставить стены' },
      { id: 'roof', text: 'Накрыть крышей' },
      { id: 'door', text: 'Поставить дверь' },
    ],
    hint: 'Без пола стены некуда ставить. Дверь — в конце.',
    praise: 'Домик стоит. Можно звать друга в гости.',
  },
  {
    kind: 'choice',
    id: 'join',
    prompt: 'Друг уже в игре и пишет: заходи. Что нажать?',
    options: [
      { id: 'join', text: 'Join — зайти к другу' },
      { id: 'leave', text: 'Выйти из аккаунта' },
      { id: 'delete', text: 'Удалить это место' },
    ],
    correctId: 'join',
    hint: 'Друг зовёт к себе, а не просит всё стереть.',
    praise: 'Ты в его сервере. Можно бежать вместе.',
  },
  {
    kind: 'choice',
    id: 'which-obby',
    prompt: 'Бежишь, прыгаешь, падаешь и снова с чекпоинта. Что это за режим?',
    options: [
      { id: 'obby', text: 'Обби' },
      { id: 'cook', text: 'Симулятор готовки' },
      { id: 'chat', text: 'Тихий чат без прыжков' },
    ],
    correctId: 'obby',
    hint: 'Чекпоинты и прыжки — примета обби.',
    praise: 'Это обби. Самый честный жанр для двоих.',
  },
  {
    kind: 'choice',
    id: 'which-tycoon',
    prompt: 'Ставишь конвейеры, копишь деньги и открываешь новые этажи. Что это?',
    options: [
      { id: 'tycoon', text: 'Тайкун' },
      { id: 'hide', text: 'Прятки' },
      { id: 'avatar', text: 'Только примерка аватара' },
    ],
    correctId: 'tycoon',
    hint: 'Деньги и новые этажи копят в тайкуне.',
    praise: 'Тайкун угадан. Завод уже гудит.',
  },
];
