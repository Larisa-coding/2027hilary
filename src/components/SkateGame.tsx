import { useEffect, useRef, type PointerEvent as ReactPointerEvent } from 'react';
import styles from './SkateGame.module.css';

type SkateGameProps = {
  onGoal: () => void;
};

type Body = { x: number; y: number; r: number };

const OBSTACLES: Body[] = [
  { x: 42, y: 50, r: 7 },
  { x: 58, y: 28, r: 6 },
  { x: 64, y: 72, r: 6 },
];

const NET = { x: 86, y: 36, w: 12, h: 28 };

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const pushOut = (player: Body, block: Body) => {
  const dx = player.x - block.x;
  const dy = player.y - block.y;
  const dist = Math.hypot(dx, dy) || 0.001;
  const need = player.r + block.r;
  if (dist >= need) return;
  const scale = need / dist;
  player.x = block.x + dx * scale;
  player.y = block.y + dy * scale;
};

export const SkateGame = ({ onGoal }: SkateGameProps) => {
  const rinkRef = useRef<HTMLDivElement>(null);
  const skaterRef = useRef<HTMLDivElement>(null);
  const puckRef = useRef<HTMLDivElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const npcRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const scored = useRef(false);
  const held = useRef({ x: 0, y: 0 });
  const keys = useRef(new Set<string>());

  useEffect(() => {
    const pos = { x: 14, y: 50, vx: 0, vy: 0 };
    const npcs = [
      { x: 30, y: 22, phase: 0 },
      { x: 36, y: 78, phase: 1.4 },
    ];
    let frame = 0;
    let last = performance.now();

    const paint = () => {
      if (skaterRef.current) {
        skaterRef.current.style.left = `${pos.x}%`;
        skaterRef.current.style.top = `${pos.y}%`;
      }
      if (puckRef.current) {
        const speed = Math.hypot(pos.vx, pos.vy);
        const ox = speed > 1 ? (pos.vx / speed) * 5 : 4;
        const oy = speed > 1 ? (pos.vy / speed) * 5 : 0;
        puckRef.current.style.left = `${pos.x + ox}%`;
        puckRef.current.style.top = `${pos.y + oy}%`;
      }
      npcs.forEach((npc, index) => {
        const node = npcRefs.current[index];
        if (!node) return;
        node.style.left = `${npc.x}%`;
        node.style.top = `${npc.y}%`;
      });
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(event.key)) {
        event.preventDefault();
        keys.current.add(event.key);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => keys.current.delete(event.key);

    const tick = (now: number) => {
      const dt = Math.min(0.032, (now - last) / 1000);
      last = now;
      if (!scored.current) {
        let ax = held.current.x;
        let ay = held.current.y;
        if (keys.current.has('ArrowLeft')) ax -= 1;
        if (keys.current.has('ArrowRight')) ax += 1;
        if (keys.current.has('ArrowUp')) ay -= 1;
        if (keys.current.has('ArrowDown')) ay += 1;
        const length = Math.hypot(ax, ay);
        if (length > 1) {
          ax /= length;
          ay /= length;
        }
        pos.vx = ax * 46;
        pos.vy = ay * 46;
        pos.x = clamp(pos.x + pos.vx * dt, 6, 94);
        pos.y = clamp(pos.y + pos.vy * dt, 8, 92);
        const player = { x: pos.x, y: pos.y, r: 4.5 };
        for (const obstacle of OBSTACLES) pushOut(player, obstacle);
        npcs.forEach((npc, index) => {
          npc.phase += dt;
          npc.x = 28 + index * 8 + Math.sin(npc.phase * 0.8) * 6;
          npc.y = 24 + index * 48 + Math.cos(npc.phase * 0.6) * 8;
          pushOut(player, { x: npc.x, y: npc.y, r: 4.5 });
        });
        pos.x = clamp(player.x, 6, 94);
        pos.y = clamp(player.y, 8, 92);
        const inNet =
          pos.x > NET.x && pos.x < NET.x + NET.w && pos.y > NET.y && pos.y < NET.y + NET.h;
        if (inNet) {
          scored.current = true;
          onGoal();
        }
      }
      paint();
      frame = requestAnimationFrame(tick);
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    paint();
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [onGoal]);

  const resetStick = () => {
    held.current = { x: 0, y: 0 };
    if (knobRef.current) knobRef.current.style.transform = 'translate(0px, 0px)';
  };

  const moveStick = (clientX: number, clientY: number) => {
    const base = stickRef.current;
    const knob = knobRef.current;
    if (!base || !knob) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const max = rect.width * 0.34;
    const len = Math.hypot(dx, dy) || 1;
    if (len > max) {
      dx = (dx / len) * max;
      dy = (dy / len) * max;
    }
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
    held.current = { x: dx / max, y: dy / max };
  };

  const handleStickDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    moveStick(event.clientX, event.clientY);
  };

  const handleStickMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    moveStick(event.clientX, event.clientY);
  };

  return (
    <div className={styles.rink} ref={rinkRef} data-testid="skate-rink">
      <span className={styles.lights} aria-hidden="true" />
      <span className={styles.line} aria-hidden="true" />
      {OBSTACLES.map((obstacle, index) => (
        <span
          key={index}
          className={styles.cone}
          style={{ left: `${obstacle.x}%`, top: `${obstacle.y}%` }}
          aria-hidden="true"
        />
      ))}
      <span className={styles.npc} ref={(node) => { npcRefs.current[0] = node; }} aria-hidden="true" />
      <span className={styles.npc} ref={(node) => { npcRefs.current[1] = node; }} aria-hidden="true" />
      <div className={styles.crease} data-testid="goal-crease" />
      <p className={styles.hint} data-testid="goal-hint">
        Бей в светящиеся ворота справа
      </p>
      <div className={styles.net} style={{ left: `${NET.x}%`, top: `${NET.y}%`, width: `${NET.w}%`, height: `${NET.h}%` }} data-testid="goal-net">
        <span className={styles.mesh} />
      </div>
      <div className={styles.puck} ref={puckRef} data-testid="puck" aria-hidden="true" />
      <div className={styles.skater} ref={skaterRef} data-testid="skater" aria-label="Марк на коньках" />
      <div
        ref={stickRef}
        className={styles.stick}
        data-testid="skate-joystick"
        aria-label="Джойстик: веди Марка по льду"
        onPointerDown={handleStickDown}
        onPointerMove={handleStickMove}
        onPointerUp={resetStick}
        onPointerCancel={resetStick}
      >
        <span ref={knobRef} className={styles.knob} />
      </div>
    </div>
  );
};
