export type XmasDebug = {
  kind: 'memory' | 'battle' | 'tic' | 'snake';
  cards?: { kind: string; nx: number; ny: number; up: boolean; matched: boolean }[];
  enemy?: { x: number; y: number; nx: number; ny: number; ship: boolean }[];
  cells?: { x: number; y: number; nx: number; ny: number }[];
  snake?: { x: number; z: number; alive: boolean; foods: { x: number; z: number }[] };
};

declare global {
  interface Window {
    __xmas?: XmasDebug;
  }
}

export {};
