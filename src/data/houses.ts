import type { HouseId } from '../types';

export type HouseMeta = {
  id: HouseId;
  title: string;
  hint: string;
  lockedHint: string;
};

export const HOUSES: HouseMeta[] = [
  {
    id: 'minecraft',
    title: 'Блочный мир',
    hint: 'Трава, камень, снег — и дворец',
    lockedHint: '',
  },
  {
    id: 'hockey',
    title: 'Ледовая арена',
    hint: 'Карточки игроков, лёд и гол',
    lockedHint: '',
  },
  {
    id: 'school',
    title: 'Школа секретных знаний',
    hint: 'Десять заданий без шпаргалок',
    lockedHint: '',
  },
  {
    id: 'memory',
    title: 'Дом памяти',
    hint: 'Шестнадцать карточек, восемь пар',
    lockedHint: '',
  },
  {
    id: 'secret',
    title: 'Секретный дом',
    hint: 'Здесь легко пропустить самое важное',
    lockedHint: 'Сначала четыре награды',
  },
];
