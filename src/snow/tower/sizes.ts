export type TowerSquish = {
  id: string;
  name: string;
  size: number;
  color: string;
};

export const TOWER_SQUISHES: TowerSquish[] = [
  { id: 'huge', name: 'Огромный', size: 104, color: '#ff8fab' },
  { id: 'big', name: 'Большой', size: 88, color: '#ffb4d4' },
  { id: 'mid', name: 'Средний', size: 74, color: '#c9b6ff' },
  { id: 'small', name: 'Малыш', size: 60, color: '#8ed0ff' },
  { id: 'tiny', name: 'Кроха', size: 48, color: '#ffe08a' },
];
