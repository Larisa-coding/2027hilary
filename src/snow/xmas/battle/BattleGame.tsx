import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  CapsuleGeometry,
  CircleGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Plane,
  Raycaster,
  SphereGeometry,
  Vector2,
  Vector3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import frameStyles from '../XmasFrame.module.css';
import { playFlip, playHit, playWin } from '../audio';
import { burst, celebrate, type Burst } from '../particles';
import { createXmasStage, PAL } from '../scene';
import { XmasFrame } from '../XmasFrame';

type BattleGameProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

type Cell = { x: number; y: number };

type Ship = {
  cells: Cell[];
  hits: number;
  mesh: Group;
};

const COLORS = [PAL.red, PAL.emerald, PAL.gold, 0xfff6ea, 0x2f6f9a];

const keyOf = (cell: Cell) => `${cell.x},${cell.y}`;

const placeFleet = (grid: number): Cell[][] => {
  const lengths = [3, 2, 2, 1, 1];
  for (let attempt = 0; attempt < 50; attempt += 1) {
    const taken = new Set<string>();
    const ships: Cell[][] = [];
    let failed = false;
    for (const length of lengths) {
      let placed = false;
      for (let tryCell = 0; tryCell < 90; tryCell += 1) {
        const across = Math.random() < 0.5;
        const x = Math.floor(Math.random() * (across ? grid - length + 1 : grid));
        const y = Math.floor(Math.random() * (across ? grid : grid - length + 1));
        const cells = Array.from({ length }, (_, index) => ({
          x: x + (across ? index : 0),
          y: y + (across ? 0 : index),
        }));
        if (cells.some((cell) => taken.has(keyOf(cell)))) continue;
        cells.forEach((cell) => taken.add(keyOf(cell)));
        ships.push(cells);
        placed = true;
        break;
      }
      if (!placed) {
        failed = true;
        break;
      }
    }
    if (!failed) return ships;
  }
  return [];
};

const makeSled = (span: number, color: number) => {
  const group = new Group();
  const hull = new Mesh(
    new RoundedBoxGeometry(Math.max(0.34, span), 0.16, 0.28, 2, 0.06),
    new MeshStandardMaterial({ color, roughness: 0.46, metalness: 0.08 }),
  );
  hull.castShadow = true;
  const runnerGeo = new CapsuleGeometry(0.035, Math.max(0.2, span * 0.72), 2, 6);
  const runnerMat = new MeshStandardMaterial({ color: PAL.gold, roughness: 0.35, metalness: 0.4 });
  const left = new Mesh(runnerGeo, runnerMat);
  left.rotation.z = Math.PI / 2;
  left.position.set(0, -0.1, 0.11);
  const right = new Mesh(runnerGeo, runnerMat);
  right.rotation.z = Math.PI / 2;
  right.position.set(0, -0.1, -0.11);
  const nose = new Mesh(new SphereGeometry(0.07, 10, 8), runnerMat);
  nose.position.set(span * 0.48, 0.06, 0);
  group.add(hull, left, right, nose);
  return group;
};

export const BattleGame = ({ alreadyDone, onBack, onWin }: BattleGameProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [round, setRound] = useState(0);
  const [grid, setGrid] = useState<6 | 8>(6);
  const [hits, setHits] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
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
    stage.camera.position.set(0, 11.5, 7.4);
    stage.camera.lookAt(0, 0, 0.2);
    const sparks: Burst[] = [];
    const geos: { dispose: () => void }[] = [];
    const mats: { dispose: () => void }[] = [];
    const gap = grid === 8 ? 0.5 : 0.66;
    const origin = -((grid - 1) * gap) / 2;
    const spot = (cell: Cell) => new Vector3(origin + cell.x * gap, 0.05, origin + cell.y * gap);

    const lake = new Mesh(
      new CircleGeometry(3.6, 36),
      new MeshPhysicalMaterial({
        color: 0x7eb8dc,
        roughness: 0.16,
        metalness: 0.02,
        clearcoat: 0.6,
        transmission: 0.22,
        thickness: 0.4,
        transparent: true,
        opacity: 0.92,
      }),
    );
    lake.rotation.x = -Math.PI / 2;
    lake.position.y = -0.04;
    lake.receiveShadow = true;
    stage.world.add(lake);
    geos.push(lake.geometry);
    mats.push(lake.material);

    const iceMat = new MeshPhysicalMaterial({
      color: PAL.ice,
      roughness: 0.2,
      metalness: 0,
      clearcoat: 0.45,
      transmission: 0.12,
      thickness: 0.2,
      transparent: true,
      opacity: 0.88,
    });
    mats.push(iceMat);
    const tileGeo = new RoundedBoxGeometry(gap * 0.86, 0.06, gap * 0.86, 2, 0.02);
    geos.push(tileGeo);

    const enemy = new Group();
    enemy.position.z = -0.85;
    const player = new Group();
    player.position.set(0, 0, 2.55);
    player.scale.setScalar(grid === 8 ? 0.48 : 0.55);
    stage.world.add(enemy, player);

    const buildSide = (fleet: Cell[][], parent: Group, clickable: boolean) => {
      const ships: Ship[] = fleet.map((cells, index) => {
        const across = cells.every((cell) => cell.y === cells[0]?.y);
        const span = Math.max(gap * 0.7, (cells.length - 1) * gap + gap * 0.45);
        const mesh = makeSled(span, COLORS[index % COLORS.length] ?? PAL.red);
        const first = cells[0];
        const last = cells[cells.length - 1];
        if (first && last) {
          mesh.position.copy(spot(first).lerp(spot(last), 0.5));
          mesh.position.y = 0.16;
          if (!across) mesh.rotation.y = Math.PI / 2;
        }
        parent.add(mesh);
        mesh.traverse((obj) => {
          obj.raycast = () => {};
          const meshObj = obj as Mesh;
          if (meshObj.geometry && !geos.includes(meshObj.geometry)) geos.push(meshObj.geometry);
          const material = meshObj.material;
          if (material && !Array.isArray(material) && !mats.includes(material)) mats.push(material);
        });
        return { cells, hits: 0, mesh };
      });
      const tiles: { mesh: Mesh; cell: Cell }[] = [];
      for (let y = 0; y < grid; y += 1) {
        for (let x = 0; x < grid; x += 1) {
          const tile = new Mesh(tileGeo, iceMat);
          const cell = { x, y };
          tile.position.copy(spot(cell));
          if (clickable) tile.userData.cell = cell;
          parent.add(tile);
          tiles.push({ mesh: tile, cell });
        }
      }
      return { ships, tiles };
    };

    const enemySide = buildSide(placeFleet(grid), enemy, true);
    const playerSide = buildSide(placeFleet(grid), player, false);
    const enemyShots = new Set<string>();
    const playerShots = new Set<string>();
    let hunt: Cell[] = [];
    let busy = false;
    let over = false;
    const scratch = new Vector3();

    const marker = (parent: Group, cell: Cell, color: number) => {
      const mesh = new Mesh(
        new SphereGeometry(gap * 0.16, 10, 8),
        new MeshStandardMaterial({ color, roughness: 0.4, emissive: color, emissiveIntensity: 0.4 }),
      );
      geos.push(mesh.geometry);
      mats.push(mesh.material);
      mesh.position.copy(spot(cell));
      mesh.position.y = 0.14;
      parent.add(mesh);
      gsap.from(mesh.scale, { x: 0.2, y: 0.2, z: 0.2, duration: 0.35, ease: 'back.out(1.6)' });
    };

    const sink = (ship: Ship) => {
      gsap.to(ship.mesh.position, { y: -0.55, duration: 0.8, ease: 'power2.inOut' });
      gsap.to(ship.mesh.rotation, { z: 0.4, duration: 0.8, ease: 'power2.inOut' });
    };

    const splash = (parent: Group, cell: Cell, color: number, smoke: boolean) => {
      const point = spot(cell);
      parent.localToWorld(point);
      sparks.push(burst(stage.scene, point, color, smoke ? 22 : 28, smoke ? 1.2 : 1.8));
    };

    const applyShot = (ships: Ship[], cell: Cell, parent: Group) => {
      const ship = ships.find((item) => item.cells.some((part) => part.x === cell.x && part.y === cell.y));
      if (!ship) {
        playHit();
        marker(parent, cell, 0xfff6ea);
        splash(parent, cell, 0xfff6ea, false);
        return 'miss' as const;
      }
      ship.hits += 1;
      playFlip();
      marker(parent, cell, PAL.red);
      splash(parent, cell, 0x3c4a5e, true);
      if (ship.hits >= ship.cells.length) {
        sink(ship);
        return 'sunk' as const;
      }
      return 'hit' as const;
    };

    const allSunk = (ships: Ship[]) => ships.every((ship) => ship.hits >= ship.cells.length);

    const end = (victory: boolean) => {
      over = true;
      if (victory) {
        if (!wonSent.current) {
          wonSent.current = true;
          playWin();
          celebrate(stage.scene, new Vector3(0, 1.2, 0), sparks);
          setWon(true);
          onWinRef.current();
        }
        return;
      }
      setLost(true);
    };

    const aiShoot = () => {
      if (over) return;
      let cell: Cell | undefined;
      while (hunt.length > 0 && !cell) {
        const next = hunt.shift();
        if (next && !playerShots.has(keyOf(next))) cell = next;
      }
      if (!cell) {
        const open: Cell[] = [];
        for (let y = 0; y < grid; y += 1) {
          for (let x = 0; x < grid; x += 1) {
            if (!playerShots.has(`${x},${y}`)) open.push({ x, y });
          }
        }
        cell = open[Math.floor(Math.random() * open.length)];
      }
      if (!cell) return;
      playerShots.add(keyOf(cell));
      const result = applyShot(playerSide.ships, cell, player);
      const struck = playerSide.ships.find((ship) => ship.cells.some((part) => part.x === cell?.x && part.y === cell?.y));
      if (result === 'sunk' && struck) {
        const members = new Set(struck.cells.map(keyOf));
        hunt = hunt.filter((item) => !members.has(keyOf(item)));
      } else if (result === 'hit') {
        [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dx, dy]) => {
          const next = { x: cell.x + (dx ?? 0), y: cell.y + (dy ?? 0) };
          if (next.x < 0 || next.y < 0 || next.x >= grid || next.y >= grid) return;
          if (!playerShots.has(keyOf(next))) hunt.push(next);
        });
      }
      if (allSunk(playerSide.ships)) {
        end(false);
        busy = false;
        return;
      }
      if (result === 'miss') {
        busy = false;
        return;
      }
      window.setTimeout(aiShoot, 650);
    };

    const picker = new Raycaster();
    const pointer = new Vector2();
    const plane = new Plane(new Vector3(0, 1, 0), -0.05);
    const hitPoint = new Vector3();
    const pickCell = (clientX: number, clientY: number): Cell | null => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width < 2 || rect.height < 2) return null;
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      picker.setFromCamera(pointer, stage.camera);
      if (!picker.ray.intersectPlane(plane, hitPoint)) return null;
      enemy.updateWorldMatrix(true, false);
      enemy.worldToLocal(hitPoint);
      const x = Math.round((hitPoint.x - origin) / gap);
      const y = Math.round((hitPoint.z - origin) / gap);
      if (x < 0 || y < 0 || x >= grid || y >= grid) return null;
      return { x, y };
    };

    const onPointer = (event: PointerEvent) => {
      if (busy || over) return;
      const cell = pickCell(event.clientX, event.clientY);
      if (!cell || enemyShots.has(keyOf(cell))) return;
      enemyShots.add(keyOf(cell));
      setRunning(true);
      const result = applyShot(enemySide.ships, cell, enemy);
      if (result !== 'miss') setHits((value) => value + 1);
      if (allSunk(enemySide.ships)) {
        end(true);
        return;
      }
      if (result === 'miss') {
        busy = true;
        window.setTimeout(aiShoot, 650);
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
        kind: 'battle',
        enemy: enemySide.tiles.map((tile) => {
          tile.mesh.getWorldPosition(scratch);
          scratch.project(stage.camera);
          const ship = enemySide.ships.some((item) => item.cells.some((cell) => cell.x === tile.cell.x && cell.y === tile.cell.y));
          return { x: tile.cell.x, y: tile.cell.y, nx: (scratch.x + 1) / 2, ny: (1 - scratch.y) / 2, ship };
        }),
      };
    });

    return () => {
      canvas.removeEventListener('pointerdown', onPointer);
      if (window.__xmas?.kind === 'battle') delete window.__xmas;
      sparks.forEach((spark) => spark.dispose());
      geos.forEach((geo) => geo.dispose());
      mats.forEach((mat) => mat.dispose());
      stage.dispose();
    };
  }, [grid, round]);

  const handleRestart = () => {
    wonSent.current = false;
    setHits(0);
    setSeconds(0);
    setRunning(false);
    setWon(false);
    setLost(false);
    setRound((value) => value + 1);
  };

  const handleSize = () => {
    setGrid((value) => (value === 6 ? 8 : 6));
    handleRestart();
  };

  return (
    <XmasFrame
      title="Флот"
      scoreLabel="Попадания"
      score={hits}
      seconds={seconds}
      hint="Ледяное озеро. Сани прячутся под прозрачным льдом."
      cottage="blue"
      detail="Вражеский флот ушёл под лёд."
      alreadyDone={alreadyDone}
      won={won}
      lost={lost}
      lossText="Твои сани утонули. Ещё заход?"
      canvasRef={canvasRef}
      onBack={onBack}
      onRestart={handleRestart}
      tools={
        <button type="button" className={frameStyles.chip} data-testid="battle-size" onClick={handleSize}>
          Поле {grid === 6 ? '8×8' : '6×6'}
        </button>
      }
    />
  );
};
