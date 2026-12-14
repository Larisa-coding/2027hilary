import { useEffect, useRef, useState } from 'react';
import { faceTile, type FaceKey } from '../builder/tiles';
import {
  BLOCKS,
  CENTER,
  type BlockId,
  type CheckName,
  Plot,
  adjacentCell,
  cameraOf,
  evaluateTown,
  pickBlock,
  project,
  townReady,
  type View,
} from '../builder/world';
import styles from './VoxelPlot.module.css';

type VoxelPlotProps = {
  onReady: () => void;
};

const NAMES: Record<BlockId, string> = {
  grass: 'Трава',
  dirt: 'Земля',
  stone: 'Камень',
  wood: 'Дерево',
  glass: 'Стекло',
  snow: 'Снег',
};

const CHECKS: { id: CheckName; label: string }[] = [
  { id: 'walls', label: 'Каменные стены' },
  { id: 'roof', label: 'Снежная крыша' },
  { id: 'door', label: 'Деревянная дверь' },
  { id: 'window', label: 'Стеклянное окно' },
  { id: 'tower', label: 'Башня' },
];

const tileKey = (block: BlockId, ny: number, nx: number): FaceKey => {
  if (block === 'grass' && ny === 1) return 'grassTop';
  if (block === 'grass' && ny === 0) return 'grassSide';
  if (block === 'grass') return 'dirt';
  if (block === 'wood' && ny === 1) return 'woodTop';
  if (block === 'wood') return 'wood';
  if (block === 'glass') return 'glass';
  if (block === 'snow') return 'snow';
  if (block === 'dirt') return 'dirt';
  void nx;
  return 'stone';
};

const shadeOf = (ny: number, nx: number, nz: number) => {
  if (ny === 1) return 0;
  if (nx === 1) return 0.12;
  if (nz === -1) return 0.22;
  if (nz === 1) return 0.3;
  return 0.38;
};

export const VoxelPlot = ({ onReady }: VoxelPlotProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const plotRef = useRef(new Plot());
  const yawRef = useRef(0.85);
  const dragRef = useRef<{ x: number; y: number; moved: boolean } | null>(null);
  const [block, setBlock] = useState<BlockId>('stone');
  const blockRef = useRef(block);
  const [revision, setRevision] = useState(0);
  const [yaw, setYaw] = useState(0.85);
  const [note, setNote] = useState('Нажми на грань — блок встанет рядом. Тяни палец, чтобы обернуть мир.');
  const readyRef = useRef(false);
  const check = evaluateTown(plotRef.current);
  const built = plotRef.current.builtCount();

  useEffect(() => {
    blockRef.current = block;
  }, [block]);

  useEffect(() => {
    yawRef.current = yaw;
  }, [yaw]);

  useEffect(() => {
    if (!townReady(check) || readyRef.current) return;
    readyRef.current = true;
    onReady();
  }, [check, onReady]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const draw = () => {
      const parent = canvas.parentElement;
      const width = parent?.clientWidth ?? 320;
      const height = canvas.clientHeight || 320;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const view: View = { yaw: yawRef.current, scale: Math.min(46, width / 9.2), cx: width / 2, cy: height * 0.62 };
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const sky = ctx.createLinearGradient(0, 0, 0, height);
      sky.addColorStop(0, '#8ec6ea');
      sky.addColorStop(0.55, '#d5ecf8');
      sky.addColorStop(1, '#c9d7b8');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);
      const cam = cameraOf(view.yaw);
      const cells = plotRef.current.entries().sort((a, b) => {
        const da = (a.x - CENTER) * Math.sin(view.yaw) + (a.z - CENTER) * Math.cos(view.yaw);
        const db = (b.x - CENTER) * Math.sin(view.yaw) + (b.z - CENTER) * Math.cos(view.yaw);
        return da - db;
      });
      const passes = [cells.filter((cell) => cell.block !== 'glass'), cells.filter((cell) => cell.block === 'glass')];
      for (const pass of passes) {
        for (const cell of pass) {
          for (const face of [
            { nx: 0, ny: 1, nz: 0, ox: 0, oy: 1, oz: 0, ux: 1, uy: 0, uz: 0, vx: 0, vy: 0, vz: 1 },
            { nx: 1, ny: 0, nz: 0, ox: 1, oy: 0, oz: 0, ux: 0, uy: 0, uz: 1, vx: 0, vy: 1, vz: 0 },
            { nx: -1, ny: 0, nz: 0, ox: 0, oy: 0, oz: 1, ux: 0, uy: 0, uz: -1, vx: 0, vy: 1, vz: 0 },
            { nx: 0, ny: 0, nz: 1, ox: 1, oy: 0, oz: 1, ux: -1, uy: 0, uz: 0, vx: 0, vy: 1, vz: 0 },
            { nx: 0, ny: 0, nz: -1, ox: 0, oy: 0, oz: 0, ux: 1, uy: 0, uz: 0, vx: 0, vy: 1, vz: 0 },
          ]) {
            const facing =
              face.nx * (cam.x - (cell.x + 0.5)) +
              face.ny * (cam.y - (cell.y + 0.5)) +
              face.nz * (cam.z - (cell.z + 0.5));
            if (facing <= 0.2) continue;
            const neighbor = plotRef.current.get(cell.x + face.nx, cell.y + face.ny, cell.z + face.nz);
            if (neighbor && neighbor !== 'glass') continue;
            const o = project(cell.x + face.ox, cell.y + face.oy, cell.z + face.oz, view);
            const u = project(cell.x + face.ox + face.ux, cell.y + face.oy + face.uy, cell.z + face.oz + face.uz, view);
            const v = project(cell.x + face.ox + face.vx, cell.y + face.oy + face.vy, cell.z + face.oz + face.vz, view);
            const det = (u.x - o.x) * (v.y - o.y) - (u.y - o.y) * (v.x - o.x);
            if (Math.abs(det) < 0.4) continue;
            ctx.save();
            ctx.setTransform(dpr * (u.x - o.x), dpr * (u.y - o.y), dpr * (v.x - o.x), dpr * (v.y - o.y), dpr * o.x, dpr * o.y);
            ctx.globalAlpha = cell.block === 'glass' ? 0.72 : 1;
            ctx.drawImage(faceTile(tileKey(cell.block, face.ny, face.nx)), 0, 0, 1, 1);
            const shade = shadeOf(face.ny, face.nx, face.nz);
            if (shade > 0) {
              ctx.globalAlpha = shade;
              ctx.fillStyle = '#102033';
              ctx.fillRect(0, 0, 1, 1);
            }
            ctx.restore();
          }
        }
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.strokeStyle = 'rgba(7, 18, 40, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(width / 2 - 10, height / 2);
      ctx.lineTo(width / 2 + 10, height / 2);
      ctx.moveTo(width / 2, height / 2 - 10);
      ctx.lineTo(width / 2, height / 2 + 10);
      ctx.stroke();
    };
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    return () => observer.disconnect();
  }, [revision, yaw]);

  const viewNow = (): View => {
    const canvas = canvasRef.current;
    const width = canvas?.clientWidth ?? 320;
    const height = canvas?.clientHeight || 320;
    return { yaw: yawRef.current, scale: Math.min(46, width / 9.2), cx: width / 2, cy: height * 0.62 };
  };

  const commit = (message: string) => {
    setNote(message);
    setRevision((value) => value + 1);
  };

  const placeAt = (px: number, py: number) => {
    const hit = pickBlock(px, py, plotRef.current, viewNow());
    if (!hit) {
      commit('Мимо клетки. Жми прямо на грань блока.');
      return;
    }
    const next = adjacentCell(hit);
    const ok = plotRef.current.place(next.x, next.y, next.z, blockRef.current);
    commit(ok ? `Поставил: ${NAMES[blockRef.current]}.` : 'Сюда блок не встаёт: клетка занята или за краем.');
  };

  const breakAt = (px: number, py: number) => {
    const hit = pickBlock(px, py, plotRef.current, viewNow());
    if (!hit) {
      commit('Прицел пустой. Наведи на блок и сломай его.');
      return;
    }
    const ok = plotRef.current.breakAt(hit.x, hit.y, hit.z);
    commit(ok ? 'Блок снят.' : 'Этот слой — основание, его не сломать.');
  };

  const handlePointerDown = (event: React.PointerEvent<HTMLCanvasElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragRef.current = { x: event.clientX, y: event.clientY, moved: false };
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    if (!drag) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!drag.moved && Math.hypot(dx, dy) < 8) return;
    drag.moved = true;
    drag.x = event.clientX;
    drag.y = event.clientY;
    setYaw((value) => value - dx * 0.012);
  };

  const handlePointerUp = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag || drag.moved) return;
    const rect = event.currentTarget.getBoundingClientRect();
    placeAt(event.clientX - rect.left, event.clientY - rect.top);
  };

  const handleContext = (event: React.MouseEvent<HTMLCanvasElement>) => {
    event.preventDefault();
    const rect = event.currentTarget.getBoundingClientRect();
    breakAt(event.clientX - rect.left, event.clientY - rect.top);
  };

  const handleBreakAim = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    breakAt(canvas.clientWidth / 2, canvas.clientHeight / 2);
  };

  const handleKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setYaw((value) => value + 0.18);
    }
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setYaw((value) => value - 0.18);
    }
    const index = Number(event.key) - 1;
    const next = BLOCKS[index];
    if (next) setBlock(next);
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      placeAt(canvas.clientWidth / 2, canvas.clientHeight / 2);
    }
    if (event.key === 'Backspace' || event.key === 'x') {
      event.preventDefault();
      breakAt(canvas.clientWidth / 2, canvas.clientHeight / 2);
    }
  };

  return (
    <div className={styles.plot} onKeyDown={handleKey} tabIndex={0} aria-label="Мир кубов">
      <ul className={styles.checks}>
        {CHECKS.map((item) => (
          <li key={item.id} data-testid={`check-${item.id}`} data-done={check[item.id] ? 'true' : 'false'}>
            {check[item.id] ? '✓' : '○'} {item.label}
          </li>
        ))}
      </ul>
      <div className={styles.stage}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          data-testid="voxel-canvas"
          aria-label="Сетка блоков"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onContextMenu={handleContext}
        />
      </div>
      <p className={styles.note} role="status" data-testid="build-note">
        {note} Поставлено сверху: <span data-testid="blocks-placed">{built}</span>
      </p>
      <div className={styles.bar}>
        {BLOCKS.map((id) => (
          <button
            key={id}
            type="button"
            className={block === id ? styles.picked : styles.swatch}
            data-testid={`block-${id}`}
            aria-pressed={block === id}
            onClick={() => setBlock(id)}
          >
            <Swatch id={id} />
            {NAMES[id]}
          </button>
        ))}
        <button type="button" className={styles.break} data-testid="break-block" onClick={handleBreakAim}>
          Сломать
        </button>
        <button type="button" className={styles.turn} data-testid="orbit-left" onClick={() => setYaw((value) => value + 0.4)} aria-label="Повернуть камеру влево">
          ↺
        </button>
        <button type="button" className={styles.turn} data-testid="orbit-right" onClick={() => setYaw((value) => value - 0.4)} aria-label="Повернуть камеру вправо">
          ↻
        </button>
      </div>
    </div>
  );
};

const Swatch = ({ id }: { id: BlockId }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const key = tileKey(id, 1, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(faceTile(key), 0, 0, canvas.width, canvas.height);
  }, [id]);
  return <canvas ref={ref} className={styles.icon} width={28} height={28} aria-hidden="true" />;
};
