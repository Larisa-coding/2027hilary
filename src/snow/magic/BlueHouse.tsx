import { useEffect, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useSound } from '../../hooks/useSound';
import { HouseShell } from '../HouseShell';
import { PRAISE } from '../praise';
import { SquishFace } from '../SquishFace';
import { WinBanner } from '../WinBanner';
import styles from './BlueHouse.module.css';

type BlueHouseProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

type Floater = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

const COLORS = ['#ff8fab', '#c9b6ff', '#ffe08a', '#8ee0c0', '#ffd0a8'];
const GOAL = 8;
const SIZE = 84;

const spawn = (id: number, width: number, height: number, slow: boolean): Floater => {
  const speed = slow ? 36 : 64 + Math.random() * 36;
  const angle = Math.random() * Math.PI * 2;
  return {
    id,
    x: 8 + Math.random() * Math.max(8, width - SIZE - 8),
    y: 8 + Math.random() * Math.max(8, height - SIZE - 8),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
  };
};

export const BlueHouse = ({ alreadyDone, onBack, onWin }: BlueHouseProps) => {
  const sound = useSound();
  const reduced = usePrefersReducedMotion();
  const [won, setWon] = useState(false);
  const [caught, setCaught] = useState(0);
  const fieldRef = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<number, HTMLButtonElement>());
  const floaters = useRef<Floater[]>([]);
  const caughtRef = useRef(0);
  const wonRef = useRef(false);

  useEffect(() => {
    if (won) return undefined;
    const field = fieldRef.current;
    if (!field) return undefined;

    const boot = () => {
      const width = field.clientWidth;
      const height = field.clientHeight;
      floaters.current = [0, 1, 2].map((id) => spawn(id, width, height, reduced));
      floaters.current.forEach((floater) => {
        const node = nodes.current.get(floater.id);
        if (!node) return;
        node.style.transform = `translate(${floater.x}px, ${floater.y}px)`;
      });
    };
    boot();

    let frame = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.034, (now - last) / 1000);
      last = now;
      const width = field.clientWidth;
      const height = field.clientHeight;
      floaters.current.forEach((floater) => {
        floater.x += floater.vx * dt;
        floater.y += floater.vy * dt;
        if (floater.x < 0 || floater.x > width - SIZE) floater.vx *= -1;
        if (floater.y < 0 || floater.y > height - SIZE) floater.vy *= -1;
        floater.x = Math.min(Math.max(0, floater.x), Math.max(0, width - SIZE));
        floater.y = Math.min(Math.max(0, floater.y), Math.max(0, height - SIZE));
        const node = nodes.current.get(floater.id);
        if (!node) return;
        node.style.transform = `translate(${floater.x}px, ${floater.y}px)`;
      });
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [reduced, won]);

  const handleCatch = (id: number) => {
    if (wonRef.current || caughtRef.current >= GOAL) return;
    caughtRef.current += 1;
    setCaught(caughtRef.current);
    sound.play('correct');
    const field = fieldRef.current;
    const width = field?.clientWidth ?? 280;
    const height = field?.clientHeight ?? 320;
    floaters.current = floaters.current.map((floater) =>
      floater.id === id ? spawn(id, width, height, reduced) : floater,
    );
    if (caughtRef.current < GOAL) return;
    wonRef.current = true;
    setWon(true);
    onWin();
    sound.play('gift');
  };

  const handleAgain = () => {
    caughtRef.current = 0;
    wonRef.current = false;
    setCaught(0);
    setWon(false);
  };

  return (
    <HouseShell
      tone="blue"
      kicker="Синий домик"
      title="Сквиши"
      lead="Здесь только мягкие сквиши. Жми прямо на них и поймай восемь."
      alreadyDone={alreadyDone && !won}
      onBack={onBack}
    >
      {won ? (
        <WinBanner
          praise={PRAISE.blue}
          detail="Восемь сквишей в ладонях. Они тёплые и совсем не колются."
          onBack={onBack}
          onAgain={handleAgain}
          squish
        />
      ) : (
        <section className={styles.play}>
          <p className={styles.goal} data-testid="catch-count">
            Поймано {caught} из {GOAL}
          </p>
          <div className={styles.field} ref={fieldRef} data-testid="catch-field">
            {[0, 1, 2].map((id) => (
              <button
                key={id}
                type="button"
                className={styles.floater}
                ref={(node) => {
                  if (node) nodes.current.set(id, node);
                  else nodes.current.delete(id);
                }}
                aria-label="Летающий сквиш"
                data-testid={`floater-${id}`}
                onClick={() => handleCatch(id)}
              >
                <SquishFace color={COLORS[id % COLORS.length] ?? '#ff8fab'} className={styles.face} />
              </button>
            ))}
          </div>
        </section>
      )}
    </HouseShell>
  );
};
