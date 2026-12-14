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
    tag: 'Змейка',
    aria: 'Красный домик, змейка',
    left: 5,
    top: 11,
    width: 38,
    height: 23,
  },
  {
    id: 'blue',
    tag: 'Флот',
    aria: 'Синий домик, морской бой',
    left: 60,
    top: 15,
    width: 36,
    height: 22,
  },
  {
    id: 'green',
    tag: 'Пары',
    aria: 'Зелёный домик, объёмные пары',
    left: 34,
    top: 34,
    width: 36,
    height: 23,
  },
  {
    id: 'yellow',
    tag: 'Ряд',
    aria: 'Жёлтый домик, четыре в ряд',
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
