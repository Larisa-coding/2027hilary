export const BLOCKS = ['grass', 'dirt', 'stone', 'wood', 'glass', 'snow'] as const;

export type BlockId = (typeof BLOCKS)[number];

export const SIZE_X = 6;
export const SIZE_Y = 6;
export const SIZE_Z = 6;
export const CENTER = 3;

const cellKey = (x: number, y: number, z: number) => `${x},${y},${z}`;

const DIRS = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
] as const;

export class Plot {
  private readonly cells = new Map<string, BlockId>();

  constructor() {
    for (let x = 0; x < SIZE_X; x += 1) {
      for (let z = 0; z < SIZE_Z; z += 1) {
        this.cells.set(cellKey(x, 0, z), 'stone');
        this.cells.set(cellKey(x, 1, z), 'dirt');
        this.cells.set(cellKey(x, 2, z), 'grass');
      }
    }
  }

  get(x: number, y: number, z: number): BlockId | null {
    return this.cells.get(cellKey(x, y, z)) ?? null;
  }

  inBounds(x: number, y: number, z: number): boolean {
    return x >= 0 && z >= 0 && y >= 0 && x < SIZE_X && z < SIZE_Z && y < SIZE_Y;
  }

  canPlace(x: number, y: number, z: number): boolean {
    return this.inBounds(x, y, z) && y > 0 && this.get(x, y, z) === null;
  }

  place(x: number, y: number, z: number, block: BlockId): boolean {
    if (!this.canPlace(x, y, z)) return false;
    this.cells.set(cellKey(x, y, z), block);
    return true;
  }

  canBreak(x: number, y: number, z: number): boolean {
    return y > 0 && this.get(x, y, z) !== null;
  }

  breakAt(x: number, y: number, z: number): boolean {
    if (!this.canBreak(x, y, z)) return false;
    this.cells.delete(cellKey(x, y, z));
    return true;
  }

  entries(): { x: number; y: number; z: number; block: BlockId }[] {
    const found: { x: number; y: number; z: number; block: BlockId }[] = [];
    for (const [key, block] of this.cells) {
      const [x, y, z] = key.split(',').map(Number);
      if (x === undefined || y === undefined || z === undefined) continue;
      found.push({ x, y, z, block });
    }
    return found;
  }

  builtCount(): number {
    return this.entries().filter((cell) => cell.y >= 3).length;
  }
}

export type CheckName = 'walls' | 'roof' | 'window' | 'door' | 'tower';

export type TownCheck = Record<CheckName, boolean>;

const ofKind = (plot: Plot, block: BlockId) => plot.entries().filter((cell) => cell.block === block);

const componentFits = (cells: { x: number; y: number; z: number }[]) => {
  if (cells.length === 0) return false;
  const left = new Set(cells.map((cell) => cellKey(cell.x, cell.y, cell.z)));
  while (left.size > 0) {
    const start = left.values().next().value as string;
    left.delete(start);
    const queue = [start];
    const group: { x: number; y: number; z: number }[] = [];
    while (queue.length > 0) {
      const current = queue.pop();
      if (!current) continue;
      const [x, y, z] = current.split(',').map(Number);
      if (x === undefined || y === undefined || z === undefined) continue;
      group.push({ x, y, z });
      for (const [dx, dy, dz] of DIRS) {
        const next = cellKey(x + dx, y + dy, z + dz);
        if (!left.has(next)) continue;
        left.delete(next);
        queue.push(next);
      }
    }
    const spanX = Math.max(...group.map((cell) => cell.x)) - Math.min(...group.map((cell) => cell.x));
    const spanZ = Math.max(...group.map((cell) => cell.z)) - Math.min(...group.map((cell) => cell.z));
    if (group.length >= 6 && spanX >= 2 && spanZ >= 2) return true;
  }
  return false;
};

const touches = (plot: Plot, x: number, y: number, z: number, block: BlockId) =>
  DIRS.some(([dx, dy, dz]) => plot.get(x + dx, y + dy, z + dz) === block);

export const evaluateTown = (plot: Plot): TownCheck => {
  const stone = ofKind(plot, 'stone').filter((cell) => cell.y >= 3);
  const snow = ofKind(plot, 'snow');
  const roof = snow.some((cell) =>
    plot.get(cell.x + 1, cell.y, cell.z) === 'snow' &&
    plot.get(cell.x, cell.y, cell.z + 1) === 'snow' &&
    plot.get(cell.x + 1, cell.y, cell.z + 1) === 'snow',
  );
  const window = ofKind(plot, 'glass').some((cell) => touches(plot, cell.x, cell.y, cell.z, 'stone'));
  const door = ofKind(plot, 'wood').some((cell) => touches(plot, cell.x, cell.y, cell.z, 'stone'));
  let tower = false;
  for (let x = 0; x < SIZE_X && !tower; x += 1) {
    for (let z = 0; z < SIZE_Z && !tower; z += 1) {
      for (let y = 3; y <= SIZE_Y - 3; y += 1) {
        const stack = [plot.get(x, y, z), plot.get(x, y + 1, z), plot.get(x, y + 2, z)];
        if (stack.every((block) => block === 'stone' || block === 'wood')) tower = true;
      }
    }
  }
  return { walls: componentFits(stone), roof, window, door, tower };
};

export const townReady = (check: TownCheck) =>
  check.walls && check.roof && check.window && check.door && check.tower;

export type View = { yaw: number; scale: number; cx: number; cy: number };

export const project = (x: number, y: number, z: number, view: View) => {
  const cos = Math.cos(view.yaw);
  const sin = Math.sin(view.yaw);
  const wx = x - CENTER;
  const wy = y - 1.6;
  const wz = z - CENTER;
  return {
    x: view.cx + (wx * cos - wz * sin) * view.scale,
    y: view.cy + (wx * sin + wz * cos) * view.scale * 0.52 - wy * view.scale,
  };
};

export const cameraOf = (yaw: number) => ({
  x: CENTER + Math.sin(yaw) * 16,
  y: 9.5,
  z: CENTER + Math.cos(yaw) * 16,
});

export type Hit = { x: number; y: number; z: number; nx: number; ny: number; nz: number };

type Point = { x: number; y: number };

const sign = (p: Point, a: Point, b: Point) => (p.x - b.x) * (a.y - b.y) - (a.x - b.x) * (p.y - b.y);

const inTri = (p: Point, a: Point, b: Point, c: Point) => {
  const d1 = sign(p, a, b);
  const d2 = sign(p, b, c);
  const d3 = sign(p, c, a);
  const hasNeg = d1 < 0 || d2 < 0 || d3 < 0;
  const hasPos = d1 > 0 || d2 > 0 || d3 > 0;
  return !(hasNeg && hasPos);
};

type Point3 = { x: number; y: number; z: number };

const FACES: { nx: number; ny: number; nz: number; origin: Point3; u: Point3; v: Point3 }[] = [
  { nx: 0, ny: 1, nz: 0, origin: { x: 0, y: 1, z: 0 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: 0, z: 1 } },
  { nx: 1, ny: 0, nz: 0, origin: { x: 1, y: 0, z: 0 }, u: { x: 0, y: 0, z: 1 }, v: { x: 0, y: 1, z: 0 } },
  { nx: -1, ny: 0, nz: 0, origin: { x: 0, y: 0, z: 1 }, u: { x: 0, y: 0, z: -1 }, v: { x: 0, y: 1, z: 0 } },
  { nx: 0, ny: 0, nz: 1, origin: { x: 1, y: 0, z: 1 }, u: { x: -1, y: 0, z: 0 }, v: { x: 0, y: 1, z: 0 } },
  { nx: 0, ny: 0, nz: -1, origin: { x: 0, y: 0, z: 0 }, u: { x: 1, y: 0, z: 0 }, v: { x: 0, y: 1, z: 0 } },
];

export const pickBlock = (px: number, py: number, plot: Plot, view: View): Hit | null => {
  const cam = cameraOf(view.yaw);
  const pointer = { x: px, y: py };
  let best: Hit | null = null;
  let bestDist = Infinity;
  for (const cell of plot.entries()) {
    for (const face of FACES) {
      const see =
        face.nx * (cam.x - (cell.x + 0.5)) +
        face.ny * (cam.y - (cell.y + 0.5)) +
        face.nz * (cam.z - (cell.z + 0.5));
      if (see <= 0.2) continue;
      const neighbor = plot.get(cell.x + face.nx, cell.y + face.ny, cell.z + face.nz);
      if (neighbor && neighbor !== 'glass') continue;
      const o = project(cell.x + face.origin.x, cell.y + face.origin.y, cell.z + face.origin.z, view);
      const u = project(
        cell.x + face.origin.x + face.u.x,
        cell.y + face.origin.y + face.u.y,
        cell.z + face.origin.z + face.u.z,
        view,
      );
      const v = project(
        cell.x + face.origin.x + face.v.x,
        cell.y + face.origin.y + face.v.y,
        cell.z + face.origin.z + face.v.z,
        view,
      );
      const far = { x: u.x + v.x - o.x, y: u.y + v.y - o.y };
      if (!inTri(pointer, o, u, far) && !inTri(pointer, o, far, v)) continue;
      const fx = cell.x + 0.5 + face.nx * 0.5;
      const fy = cell.y + 0.5 + face.ny * 0.5;
      const fz = cell.z + 0.5 + face.nz * 0.5;
      const dist = (fx - cam.x) ** 2 + (fy - cam.y) ** 2 + (fz - cam.z) ** 2;
      if (dist >= bestDist) continue;
      bestDist = dist;
      best = { x: cell.x, y: cell.y, z: cell.z, nx: face.nx, ny: face.ny, nz: face.nz };
    }
  }
  return best;
};

export const adjacentCell = (hit: Hit) => ({ x: hit.x + hit.nx, y: hit.y + hit.ny, z: hit.z + hit.nz });
