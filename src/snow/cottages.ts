export const COTTAGE_IDS = ['red', 'blue', 'green', 'yellow', 'purple'] as const;

export type CottageId = (typeof COTTAGE_IDS)[number];

export type CottageSpot = {
  id: CottageId;
  tag: string;
  aria: string;
  left: number;
  top: number;
  width: number;
  height: number;
};

export const COTTAGES: CottageSpot[] = [
  {
    id: 'red',
    tag: 'Роблокс',
    aria: 'Красный домик, Роблокс',
    left: 5,
    top: 11,
    width: 38,
    height: 23,
  },
  {
    id: 'blue',
    tag: 'Сквиши',
    aria: 'Синий домик, лунные сквиши',
    left: 60,
    top: 15,
    width: 36,
    height: 22,
  },
  {
    id: 'green',
    tag: 'Пары',
    aria: 'Зелёный домик, игра на память',
    left: 34,
    top: 34,
    width: 36,
    height: 23,
  },
  {
    id: 'yellow',
    tag: 'Волшебство',
    aria: 'Жёлтый домик, волшебная школа',
    left: 6,
    top: 56,
    width: 38,
    height: 26,
  },
  {
    id: 'purple',
    tag: 'Подарок',
    aria: 'Сиреневый домик, охота за подарком',
    left: 58,
    top: 56,
    width: 38,
    height: 27,
  },
];
