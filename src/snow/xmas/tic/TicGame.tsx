import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  CapsuleGeometry,
  CatmullRomCurve3,
  Group,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  TorusGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { playFlip, playHit, playWin } from '../audio';
import { celebrate, type Burst, burst } from '../particles';
import { createXmasStage, PAL } from '../scene';
import { XmasFrame } from '../XmasFrame';
import frameStyles from '../XmasFrame.module.css';

type TicGameProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

type Mark = 'X' | 'O' | null;
type Mode = 'ai' | 'pass';

const SIZE = 5;
const NEED = 4;

const lineOf = (board: Mark[][], x: number, y: number, mark: Mark): { x: number; y: number }[] | null => {
  const dirs = [
    [1, 0],
    [0, 1],
    [1, 1],
    [1, -1],
  ];
  for (const [dx, dy] of dirs) {
    const cells = [];
    for (let step = 0; step < NEED; step += 1) {
      const cx = x + (dx ?? 0) * step;
      const cy = y + (dy ?? 0) * step;
      if (cx < 0 || cy < 0 || cx >= SIZE || cy >= SIZE || board[cy]?.[cx] !== mark) {
        cells.length = 0;
        break;
      }
      cells.push({ x: cx, y: cy });
    }
    if (cells.length === NEED) return cells;
  }
  return null;
};

const winner = (board: Mark[][]): { mark: 'X' | 'O'; cells: { x: number; y: number }[] } | null => {
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      const mark = board[y]?.[x];
      if (!mark) continue;
      const cells = lineOf(board, x, y, mark);
      if (cells) return { mark, cells };
    }
  }
  return null;
};

const aiMove = (board: Mark[][]): { x: number; y: number } => {
  const empty: { x: number; y: number }[] = [];
  for (let y = 0; y < SIZE; y += 1) {
    for (let x = 0; x < SIZE; x += 1) {
      if (!board[y]?.[x]) empty.push({ x, y });
    }
  }
  for (const cell of empty) {
    const row = board[cell.y];
    if (!row) continue;
    row[cell.x] = 'O';
    if (winner(board)?.mark === 'O') {
      row[cell.x] = null;
      return cell;
    }
    row[cell.x] = null;
  }
  for (const cell of empty) {
    const row = board[cell.y];
    if (!row) continue;
    row[cell.x] = 'X';
    if (winner(board)?.mark === 'X') {
      row[cell.x] = null;
      return cell;
    }
    row[cell.x] = null;
  }
  empty.sort((a, b) => Math.abs(a.x - 2) + Math.abs(a.y - 2) - (Math.abs(b.x - 2) + Math.abs(b.y - 2)) || a.y - b.y || a.x - b.x);
  return empty[0] ?? { x: 2, y: 2 };
};

const candy = () => {
  const group = new Group();
  const curve = new CatmullRomCurve3([
    new Vector3(-0.16, 0.2, 0),
    new Vector3(-0.16, 0.02, 0),
    new Vector3(-0.02, -0.12, 0),
    new Vector3(0.12, -0.2, 0),
  ]);
  const red = new MeshStandardMaterial({ color: PAL.red, roughness: 0.42 });
  const white = new MeshStandardMaterial({ color: 0xfff6ea, roughness: 0.4 });
  const cane = new Mesh(new TubeGeometry(curve, 14, 0.045, 6, false), red);
  const stripe = new Mesh(new TubeGeometry(curve, 8, 0.02, 5, false), white);
  const other = new Group();
  other.add(cane.clone(), stripe.clone());
  other.rotation.z = Math.PI / 2;
  group.add(cane, stripe, other);
  return { group, mats: [red, white], geos: [cane.geometry, stripe.geometry] };
};

const wreath = () => {
  const group = new Group();
  const ringMat = new MeshStandardMaterial({ color: PAL.emerald, roughness: 0.55 });
  const ring = new Mesh(new TorusGeometry(0.2, 0.055, 8, 16), ringMat);
  ring.rotation.x = Math.PI / 2;
  group.add(ring);
  const berryMat = new MeshStandardMaterial({ color: PAL.red, roughness: 0.4 });
  const berryGeo = new SphereGeometry(0.045, 8, 6);
  for (let i = 0; i < 5; i += 1) {
    const berry = new Mesh(berryGeo, berryMat);
    const angle = (i / 5) * Math.PI * 2;
    berry.position.set(Math.cos(angle) * 0.2, 0.02, Math.sin(angle) * 0.2);
    group.add(berry);
  }
  return { group, mats: [ringMat, berryMat], geos: [ring.geometry, berryGeo] };
};

export const TicGame = ({ alreadyDone, onBack, onWin }: TicGameProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [round, setRound] = useState(0);
  const [mode, setMode] = useState<Mode>('ai');
  const [placed, setPlaced] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
  const [lossText, setLossText] = useState('Ряд не сложился.');
  const wonSent = useRef(false);
  const onWinRef = useRef(onWin);
  onWinRef.current = onWin;

  useEffect(() => {
    if (!running || won || lost) return undefined;
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [lost, running, won]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const stage = createXmasStage(canvas);
    stage.camera.position.set(0, 10.4, 6.8);
    stage.camera.lookAt(0, 0, 0);
    const sparks: Burst[] = [];
    const geos: { dispose: () => void }[] = [];
    const mats: { dispose: () => void }[] = [];
    const board: Mark[][] = Array.from({ length: SIZE }, () => Array.from({ length: SIZE }, () => null));
    const gap = 0.78;
    const origin = -((SIZE - 1) * gap) / 2;
    const spot = (x: number, y: number) => new Vector3(origin + x * gap, 0.08, origin + y * gap);
    const tileGeo = new RoundedBoxGeometry(0.68, 0.08, 0.68, 2, 0.08);
    const tileMat = new MeshStandardMaterial({ color: 0xfff6ea, roughness: 0.62 });
    const trimMat = new MeshStandardMaterial({ color: PAL.gold, roughness: 0.35, metalness: 0.45 });
    const trimGeo = new RoundedBoxGeometry(0.74, 0.05, 0.74, 2, 0.06);
    geos.push(tileGeo, trimGeo);
    mats.push(tileMat, trimMat);
    const tiles: { mesh: Mesh; x: number; y: number }[] = [];
    for (let y = 0; y < SIZE; y += 1) {
      for (let x = 0; x < SIZE; x += 1) {
        const trim = new Mesh(trimGeo, trimMat);
        const tile = new Mesh(tileGeo, tileMat);
        const at = spot(x, y);
        trim.position.copy(at);
        tile.position.copy(at);
        tile.position.y += 0.04;
        tile.userData.cell = { x, y };
        stage.world.add(trim, tile);
        tiles.push({ mesh: tile, x, y });
      }
    }
    let turn: 'X' | 'O' = 'X';
    let over = false;
    let thinking = false;
    const scratch = new Vector3();
    const cane = candy();
    const ring = wreath();
    geos.push(...cane.geos, ...ring.geos);
    mats.push(...cane.mats, ...ring.mats);

    const beam = (cells: { x: number; y: number }[]) => {
      const start = cells[0];
      const end = cells[cells.length - 1];
      if (!start || !end) return;
      const a = spot(start.x, start.y);
      const b = spot(end.x, end.y);
      const mid = a.clone().lerp(b, 0.5);
      mid.y = 0.42;
      const length = Math.max(0.2, a.distanceTo(b) - 0.2);
      const mesh = new Mesh(
        new CapsuleGeometry(0.05, length, 2, 8),
        new MeshStandardMaterial({ color: PAL.gold, emissive: PAL.gold, emissiveIntensity: 2.6, roughness: 0.3 }),
      );
      geos.push(mesh.geometry);
      mats.push(mesh.material as MeshStandardMaterial);
      mesh.position.copy(mid);
      mesh.quaternion.setFromUnitVectors(new Vector3(0, 1, 0), b.clone().sub(a).setY(0).normalize());
      stage.world.add(mesh);
      sparks.push(burst(stage.scene, mid, PAL.gold, 30, 1.6));
    };

    const finish = (mark: 'X' | 'O', cells: { x: number; y: number }[]) => {
      over = true;
      beam(cells);
      const playerWon = mode === 'pass' || mark === 'X';
      if (playerWon) {
        if (!wonSent.current) {
          wonSent.current = true;
          playWin();
          celebrate(stage.scene, new Vector3(0, 1.2, 0), sparks);
          setWon(true);
          onWinRef.current();
        }
        return;
      }
      playHit();
      setLossText('Компьютер собрал четыре. Ещё раз?');
      setLost(true);
    };

    const drop = (x: number, y: number, mark: 'X' | 'O') => {
      const row = board[y];
      if (!row || row[x]) return;
      row[x] = mark;
      setPlaced((value) => value + 1);
      setRunning(true);
      playFlip();
      const piece = mark === 'X' ? cane.group.clone(true) : ring.group.clone(true);
      piece.position.copy(spot(x, y));
      piece.position.y = 0.28;
      piece.scale.setScalar(0.01);
      stage.world.add(piece);
      gsap.to(piece.scale, { x: 1, y: 1, z: 1, duration: 0.55, ease: 'elastic.out(1, 0.55)' });
      const found = winner(board);
      if (found) {
        finish(found.mark, found.cells);
        return;
      }
      if (board.every((line) => line.every(Boolean))) {
        over = true;
        setLossText('Ничья. Поле заполнено.');
        setLost(true);
      }
    };

    const aiTurn = () => {
      if (over || mode !== 'ai') return;
      thinking = true;
      window.setTimeout(() => {
        if (over) return;
        const cell = aiMove(board);
        drop(cell.x, cell.y, 'O');
        turn = 'X';
        thinking = false;
      }, 420);
    };

    const onPointer = (event: PointerEvent) => {
      if (over || thinking) return;
      const hits = stage.raycast(event.clientX, event.clientY);
      for (const hit of hits) {
        let node: Object3D | null = hit.object;
        while (node) {
          const cell = node.userData.cell as { x: number; y: number } | undefined;
          if (cell) {
            if (board[cell.y]?.[cell.x]) return;
            const mark = turn;
            drop(cell.x, cell.y, mark);
            if (over) return;
            if (mode === 'ai') {
              turn = 'O';
              aiTurn();
            } else {
              turn = mark === 'X' ? 'O' : 'X';
            }
            return;
          }
          node = node.parent;
        }
      }
    };
    canvas.addEventListener('pointerdown', onPointer);

    stage.start((dt) => {
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        if (!spark?.update(dt)) {
          spark?.dispose();
          sparks.splice(i, 1);
        }
      }
      if (!import.meta.env.DEV) return;
      window.__xmas = {
        kind: 'tic',
        cells: tiles.map((tile) => {
          tile.mesh.getWorldPosition(scratch);
          scratch.project(stage.camera);
          return { x: tile.x, y: tile.y, nx: (scratch.x + 1) / 2, ny: (1 - scratch.y) / 2 };
        }),
      };
    });

    return () => {
      canvas.removeEventListener('pointerdown', onPointer);
      if (window.__xmas?.kind === 'tic') delete window.__xmas;
      sparks.forEach((spark) => spark.dispose());
      geos.forEach((geo) => geo.dispose());
      mats.forEach((mat) => mat.dispose());
      stage.dispose();
    };
  }, [mode, round]);

  const handleRestart = () => {
    wonSent.current = false;
    setPlaced(0);
    setSeconds(0);
    setRunning(false);
    setWon(false);
    setLost(false);
    setRound((value) => value + 1);
  };

  const handleMode = () => {
    setMode((value) => (value === 'ai' ? 'pass' : 'ai'));
    handleRestart();
  };

  return (
    <XmasFrame
      title="Ряд"
      scoreLabel="Фишки"
      score={placed}
      seconds={seconds}
      hint={mode === 'ai' ? 'Пять на пять. Четыре в ряд. Компьютер отвечает.' : 'Вдвоём на одном телефоне. Четыре в ряд.'}
      cottage="yellow"
      detail="Четыре в ряд светятся."
      alreadyDone={alreadyDone}
      won={won}
      lost={lost}
      lossText={lossText}
      canvasRef={canvasRef}
      onBack={onBack}
      onRestart={handleRestart}
      tools={
        <button type="button" className={frameStyles.chip} data-testid="tic-mode" onClick={handleMode}>
          {mode === 'ai' ? 'Вдвоём' : 'С компьютером'}
        </button>
      }
    />
  );
};
