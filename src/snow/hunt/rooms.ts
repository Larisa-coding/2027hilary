export const ROOM_IDS = ['hall', 'kitchen', 'bedroom', 'living', 'bath'] as const;

export type RoomId = (typeof ROOM_IDS)[number];

export type RoomMeta = {
  id: RoomId;
  title: string;
  objectLabel: string;
};

export const ROOMS: RoomMeta[] = [
  { id: 'hall', title: 'Прихожая', objectLabel: 'Записка на коврике' },
  { id: 'kitchen', title: 'Кухня', objectLabel: 'Кружка какао' },
  { id: 'bedroom', title: 'Спальня', objectLabel: 'Спящий сквиш' },
  { id: 'living', title: 'Гостиная', objectLabel: 'Гирлянда' },
  { id: 'bath', title: 'Ванная', objectLabel: 'Ванна' },
];

export const HUNT_COPY = {
  start: 'Начни с прихожей. Нажми на записку.',
  hallClue: 'Подарок любит тепло. Загляни туда, где пахнет какао.',
  hallAgain: 'Записку ты уже прочитала. Дальше — кухня.',
  kitchenEarly: 'Сначала прочитай записку в прихожей.',
  kitchenClue: 'Какао сладкое, но подарка нет. Иди туда, где спит самый мягкий сквиш.',
  kitchenAgain: 'На кухне больше нет подсказок.',
  bedEarly: 'Сквиш ещё спит. Он заговорит, когда подсказка приведёт сюда.',
  bedClue: 'Сквиш шепчет: ищи ванную. Подарок спрятан в самой ванне.',
  bedAgain: 'Сквиш уже всё сказал. Теперь ванная.',
  living: 'В гостиной уютно, гирлянда горит, а тайника нет. Вспомни про воду.',
  bathEarly: 'Вода ещё тихая. Сначала прихожая, потом кухня, потом спальня.',
  foundTitle: 'Вот он, в ванне',
  foundBody:
    'Хилари, ты дошла. Подарок прятался в ванной — среди тёплой воды и мыльных пузырей. Он ждёт тебя в настоящей ванной. Ты читала подсказки и не свернула. Это очень тепло.',
};
