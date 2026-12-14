import { useEffect, useRef, useState } from 'react';
import { useSound } from '../../hooks/useSound';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { cls } from '../../utils/cls';
import { HouseShell } from '../HouseShell';
import { SquishFace } from '../SquishFace';
import { WinBanner } from '../WinBanner';
import { CATCH_GOAL, SPELLS } from './spells';
import styles from './BlueHouse.module.css';

type BlueHouseProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

type Phase = 'spell' | 'catch' | 'win';

type Floater = {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
};

const COLORS = ['#ff8fab', '#c9b6ff', '#ffe08a', '#8ee0c0', '#ffd0a8'];

const spawn = (id: number, width: number, height: number, slow: boolean): Floater => {
  const speed = slow ? 28 : 70 + Math.random() * 50;
  const angle = Math.random() * Math.PI * 2;
  return {
    id,
    x: 8 + Math.random() * Math.max(8, width - 84),
    y: 8 + Math.random() * Math.max(8, height - 84),
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    color: COLORS[id % COLORS.length] ?? '#ff8fab',
  };
};

export const BlueHouse = ({ alreadyDone, onBack, onWin }: BlueHouseProps) => {
  const sound = useSound();
  const reduced = usePrefersReducedMotion();
  const [phase, setPhase] = useState<Phase>('spell');
  const [spellIndex, setSpellIndex] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [caught, setCaught] = useState(0);
  const fieldRef = useRef<HTMLDivElement>(null);
  const nodes = useRef(new Map<number, HTMLButtonElement>());
  const floaters = useRef<Floater[]>([]);
  const caughtRef = useRef(0);
  const phaseRef = useRef<Phase>('spell');

  phaseRef.current = phase;
  const spell = SPELLS[spellIndex];

  useEffect(() => {
    if (phase !== 'catch') return undefined;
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
        if (floater.x < 0 || floater.x > width - 76) floater.vx *= -1;
        if (floater.y < 0 || floater.y > height - 76) floater.vy *= -1;
        floater.x = Math.min(Math.max(0, floater.x), Math.max(0, width - 76));
        floater.y = Math.min(Math.max(0, floater.y), Math.max(0, height - 76));
        const node = nodes.current.get(floater.id);
        if (!node) return;
        node.style.transform = `translate(${floater.x}px, ${floater.y}px)`;
      });
      frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [phase, reduced]);

  const handleSpell = (id: string) => {
    if (!spell || solved || missed.includes(id)) return;
    if (id !== spell.correctId) {
      setMissed((prev) => [...prev, id]);
      setNote(spell.hint);
      return;
    }
    setSolved(true);
    setNote(spell.praise);
    sound.play('correct');
  };

  const handleNextSpell = () => {
    if (!solved) return;
    const last = spellIndex >= SPELLS.length - 1;
    if (last) {
      setPhase('catch');
      setNote(null);
      return;
    }
    setSpellIndex((value) => value + 1);
    setMissed([]);
    setSolved(false);
    setNote(null);
  };

  const handleCatch = (id: number) => {
    if (phaseRef.current !== 'catch') return;
    if (caughtRef.current >= CATCH_GOAL) return;
    caughtRef.current += 1;
    setCaught(caughtRef.current);
    sound.play('correct');
    const field = fieldRef.current;
    const width = field?.clientWidth ?? 280;
    const height = field?.clientHeight ?? 320;
    floaters.current = floaters.current.map((floater) =>
      floater.id === id ? spawn(id, width, height, reduced) : floater,
    );
    if (caughtRef.current >= CATCH_GOAL) {
      phaseRef.current = 'win';
      setPhase('win');
      onWin();
      sound.play('gift');
    }
  };

  const handleAgain = () => {
    caughtRef.current = 0;
    phaseRef.current = 'spell';
    setPhase('spell');
    setSpellIndex(0);
    setMissed([]);
    setSolved(false);
    setNote(null);
    setCaught(0);
  };

  return (
    <HouseShell
      tone="blue"
      kicker="Синий домик"
      title="Лунные сквиши"
      lead="Здесь летает не снитч, а мягкий сквиш. Сначала два тихих заклинания, потом ловля."
      alreadyDone={alreadyDone && phase !== 'win'}
      onBack={onBack}
    >
      {phase === 'win' && (
        <WinBanner
          title="Шесть в ладонях"
          text="Ты поймала лунных сквишей. Они тёплые и совсем не колются. Синий домик светится."
          onAgain={handleAgain}
        />
      )}
      {phase === 'spell' && spell && (
        <section className={styles.play} aria-labelledby="spell-prompt">
          <p className={styles.count}>
            Заклинание {spellIndex + 1} из {SPELLS.length}
          </p>
          <h2 id="spell-prompt" className={styles.prompt}>
            {spell.prompt}
          </h2>
          <div className={styles.options} role="group" aria-label={spell.prompt}>
            {spell.options.map((option) => {
              const isMiss = missed.includes(option.id);
              const isRight = solved && option.id === spell.correctId;
              return (
                <button
                  key={option.id}
                  type="button"
                  className={cls(styles.option, isMiss && styles.miss, isRight && styles.right)}
                  onClick={() => handleSpell(option.id)}
                  disabled={solved || isMiss}
                  data-testid={`spell-${option.id}`}
                >
                  {option.text}
                </button>
              );
            })}
          </div>
          <p className={styles.note} role="status">
            {note ?? 'Выбери одно заклинание.'}
          </p>
          {solved && (
            <button type="button" className={styles.next} onClick={handleNextSpell} data-testid="spell-next">
              {spellIndex >= SPELLS.length - 1 ? 'Ловить сквишей' : 'Дальше'}
            </button>
          )}
        </section>
      )}
      {phase === 'catch' && (
        <section className={styles.play}>
          <p className={styles.goal} data-testid="catch-count">
            Поймано {caught} из {CATCH_GOAL}. Жми прямо на сквиша.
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
