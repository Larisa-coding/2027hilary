export type FaceKey = 'grassTop' | 'grassSide' | 'dirt' | 'stone' | 'wood' | 'woodTop' | 'glass' | 'snow';

const cache = new Map<FaceKey, HTMLCanvasElement>();

const rng = (seed: number) => {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
};

const hex = (color: string): [number, number, number] => {
  const value = color.replace('#', '');
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ];
};

type Pix = (x: number, y: number, color: string, alpha?: number) => void;

const speckled = (pix: Pix, rand: () => number, colors: string[]) => {
  for (let y = 0; y < 16; y += 1) {
    for (let x = 0; x < 16; x += 1) {
      const n = rand();
      const index = n > 0.86 ? colors.length - 1 : n > 0.55 ? 1 : n > 0.28 ? 2 : 0;
      pix(x, y, colors[Math.min(index, colors.length - 1)] ?? colors[0] ?? '#888');
    }
  }
};

const paintFace = (key: FaceKey): HTMLCanvasElement => {
  const canvas = document.createElement('canvas');
  canvas.width = 16;
  canvas.height = 16;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;
  const image = ctx.createImageData(16, 16);
  const pix: Pix = (x, y, color, alpha = 255) => {
    if (x < 0 || y < 0 || x > 15 || y > 15) return;
    const [r, g, b] = hex(color);
    const i = (y * 16 + x) * 4;
    image.data[i] = r ?? 0;
    image.data[i + 1] = g ?? 0;
    image.data[i + 2] = b ?? 0;
    image.data[i + 3] = alpha;
  };
  const rand = rng(key.length * 97 + key.charCodeAt(0));
  if (key === 'grassTop') speckled(pix, rand, ['#3f8f45', '#4ea64f', '#2f6d38', '#67b85a']);
  if (key === 'dirt') speckled(pix, rand, ['#6b452c', '#7c5436', '#593820', '#8d6844']);
  if (key === 'stone') speckled(pix, rand, ['#8d908c', '#7b7e7a', '#a0a39e', '#6c6f6b']);
  if (key === 'snow') speckled(pix, rand, ['#f4f7fb', '#e4eaf2', '#ffffff', '#d5deea']);
  if (key === 'grassSide') {
    speckled(pix, rand, ['#6a4a32', '#7b5638', '#5a3e2a', '#8a6848']);
    for (let y = 0; y < 4; y += 1) {
      for (let x = 0; x < 16; x += 1) pix(x, y, y === 3 && x % 3 === 0 ? '#2f6d38' : '#4ea64f');
    }
    for (let x = 0; x < 16; x += 2) pix(x, 4, '#3f8f45');
  }
  if (key === 'wood' || key === 'woodTop') {
    const base = key === 'woodTop' ? '#d2a86a' : '#c1965c';
    for (let y = 0; y < 16; y += 1) for (let x = 0; x < 16; x += 1) pix(x, y, base);
    for (let i = 0; i < 16; i += 4) {
      for (let j = 0; j < 16; j += 1) {
        if (key === 'woodTop') pix(i, j, '#8d6438');
        else pix(j, i, '#8d6438');
      }
    }
    for (let n = 0; n < 5; n += 1) pix(1 + Math.floor(rand() * 14), 1 + Math.floor(rand() * 14), '#6b4a2c');
  }
  if (key === 'glass') {
    for (let y = 0; y < 16; y += 1) {
      for (let x = 0; x < 16; x += 1) {
        const edge = x < 2 || y < 2 || x > 13 || y > 13;
        pix(x, y, edge ? '#e8f4f6' : '#bedce2', edge ? 230 : 46);
      }
    }
  }
  ctx.putImageData(image, 0, 0);
  return canvas;
};

export const faceTile = (key: FaceKey): HTMLCanvasElement => {
  const cached = cache.get(key);
  if (cached) return cached;
  const tile = paintFace(key);
  cache.set(key, tile);
  return tile;
};
