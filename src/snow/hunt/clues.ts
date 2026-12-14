export const HUNT_IDS = [
  'table',
  'sofa',
  'bookshelf',
  'armchair',
  'window',
  'bath',
  'tv',
  'wardrobe',
  'plants',
  'lamp',
  'tree',
] as const;

export type HuntId = (typeof HUNT_IDS)[number];

export const CLUE_ORDER: HuntId[] = ['table', 'sofa', 'bookshelf', 'armchair', 'window', 'bath'];

export const CLUES = [
  'Первая записка. Подарок любит мягкое. Посмотри туда, где можно утонуть в подушках.',
  'Подушки тёплые, а подарка нет. Ищи место, где живут истории и толстые книги.',
  'Книги молчат. Настоящий секрет любит тепло. Ищи кресло, где зимой лежит плед.',
  'Плед уютный, но это ещё не финал. Найди место, через которое видно снег, не выходя из дома.',
  'За стеклом только ёлочки. Последняя подсказка: подарок там, где часто много пены.',
] as const;

export const HUNT_LABELS: Record<HuntId, string> = {
  table: 'Журнальный стол',
  sofa: 'Диван с подушками',
  bookshelf: 'Книжный шкаф',
  armchair: 'Кресло с пледом',
  window: 'Окно',
  bath: 'Ванна',
  tv: 'Телевизор',
  wardrobe: 'Шкаф',
  plants: 'Растения',
  lamp: 'Лампа',
  tree: 'Ёлка',
};

export const HERRING_LINES = [
  'Тут только пыль и старые воспоминания. Ткни в другое место.',
  'Кажется, кто-то уже проверял это место. Не то.',
  'Мило, но мимо. Ткни в другое место.',
  'Нет, сюда подарок не влезет.',
] as const;
