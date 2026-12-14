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
  | (Shared & { kind: 'bug'; lines: LogLine[]; correctId: string })
  | (Shared & { kind: 'choice'; options: LogLine[]; correctId: string })
  | (Shared & { kind: 'order'; steps: LogLine[] });

export const ROBO_CHALLENGES: RoboChallenge[] = [
  {
    kind: 'bug',
    id: 'unknown-command',
    prompt: 'В логе Пипа одна строка сломана. Нажми на неё.',
    lines: [
      { id: 'wake', text: '08:01  Пип открыл глаза' },
      { id: 'step', text: '08:02  команда: ШАГ' },
      { id: 'right', text: '08:03  команда: ВПРАВО' },
      { id: 'squish', text: '08:04  команда: СКВИШЬ' },
    ],
    correctId: 'squish',
    hint: 'Ищи команду, которой у робота нет.',
    praise: 'Да. «СКВИШЬ» — не команда. Чтобы взять игрушку, пишут «ВЗЯТЬ».',
  },
  {
    kind: 'choice',
    id: 'pick-up',
    prompt: 'Какую команду отправить, чтобы Пип поднял мягкого сквиша?',
    options: [
      { id: 'jump', text: 'ПРЫГНУТЬ В СУГРОБ' },
      { id: 'take', text: 'ВЗЯТЬ СКВИШ' },
      { id: 'off', text: 'ВЫКЛЮЧИТЬСЯ' },
    ],
    correctId: 'take',
    hint: 'Сквиша берут. В сугроб прыгать не нужно.',
    praise: 'Пип аккуратно берёт сквиша. В логе появилось «ОК».',
  },
  {
    kind: 'order',
    id: 'cocoa-run',
    prompt: 'Расставь шаги по порядку. Пип несёт какао.',
    steps: [
      { id: 'wake', text: 'Проснуться' },
      { id: 'read', text: 'Прочитать лог' },
      { id: 'mug', text: 'Взять кружку' },
      { id: 'go', text: 'Дойти до тебя' },
    ],
    hint: 'Сначала проснуться. Прийти — самый последний шаг.',
    praise: 'Какао доехало тёплым. Лог прямо светится.',
  },
  {
    kind: 'bug',
    id: 'wall',
    prompt: 'Пип упёрся и стоит. В какой строке ошибка?',
    lines: [
      { id: 'snow', text: 'если снег → обойти' },
      { id: 'path', text: 'если тропинка → идти' },
      { id: 'wall', text: 'если стена → идти' },
      { id: 'friend', text: 'если друг зовёт → ответить' },
    ],
    correctId: 'wall',
    hint: 'В стену не ходят.',
    praise: 'Точно. У стены нужна команда «обойти», не «идти».',
  },
  {
    kind: 'choice',
    id: 'blocked',
    prompt: 'Лог пишет: «ПУТЬ ЗАКРЫТ». Что сделать Пипу?',
    options: [
      { id: 'repeat', text: 'Повторить ту же команду сто раз' },
      { id: 'other', text: 'Выбрать другую дорожку' },
      { id: 'erase', text: 'Стереть весь лог' },
    ],
    correctId: 'other',
    hint: 'Закрытый путь не откроется, если стучать в него одной командой.',
    praise: 'Новая дорожка нашлась. Друг ставит в логе плюсик.',
  },
  {
    kind: 'order',
    id: 'morning',
    prompt: 'Собери утро робота по порядку.',
    steps: [
      { id: 'on', text: 'Включить Пипа' },
      { id: 'bat', text: 'Проверить заряд' },
      { id: 'task', text: 'Прочитать задание' },
      { id: 'run', text: 'Выполнить задание' },
    ],
    hint: 'Сначала включить. Бежать выполнять — в самом конце.',
    praise: 'Утро без паники. Так и запишем в журнал.',
  },
  {
    kind: 'bug',
    id: 'typo',
    prompt: 'Одна команда написана с ошибкой. Найди её.',
    lines: [
      { id: 'left', text: 'ВЛЕВО' },
      { id: 'right', text: 'ВПРАВО' },
      { id: 'typo', text: 'ВПЕЁРД' },
      { id: 'stop', text: 'СТОП' },
    ],
    correctId: 'typo',
    hint: 'Прочитай буквы вслух. Одна команда спотыкается.',
    praise: '«ВПЕЁРД» — опечатка. Правильно: «ВПЕРЁД».',
  },
  {
    kind: 'choice',
    id: 'reply',
    prompt: 'Друг прислал в лог одно слово: «ЖДУ». Чем ответить?',
    options: [
      { id: 'quiet', text: 'МОЛЧАТЬ' },
      { id: 'reply', text: 'ОТВЕТ: Я ИДУ' },
      { id: 'delete', text: 'УДАЛИТЬ ДРУГА' },
    ],
    correctId: 'reply',
    hint: 'Друг ждёт ответ, не тишину.',
    praise: 'В логе теперь два голоса. Вы снова в одной игре.',
  },
];
