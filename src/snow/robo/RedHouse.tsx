import { useEffect, useReducer, useRef, useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/usePrefersReducedMotion';
import { useSound } from '../../hooks/useSound';
import { cls } from '../../utils/cls';
import { HouseShell } from '../HouseShell';
import { PRAISE } from '../praise';
import { WinBanner } from '../WinBanner';
import styles from './RedHouse.module.css';

type RedHouseProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

type Phase = 'jump' | 'dodge' | 'fork' | 'bridge' | 'stones' | 'gate' | 'friend';
type Pose = 'idle' | 'jump' | 'fall' | 'hit' | 'roll' | 'leap' | 'held';

type ObbyState = {
  phase: Phase;
  jump: number;
  dodge: number;
  lane: number;
  mark: number;
  step: number;
  gate: number;
  note: string;
  pose: Pose;
  tick: number;
  won: boolean;
};

type Action =
  | { type: 'jump' }
  | { type: 'fall' }
  | { type: 'dodge'; lane: number }
  | { type: 'crushed' }
  | { type: 'path'; path: 'bridge' | 'stones' }
  | { type: 'plank'; index: number }
  | { type: 'stone'; index: number }
  | { type: 'move'; move: 'roll' | 'leap' }
  | { type: 'hold' }
  | { type: 'win' }
  | { type: 'again' };

const START: ObbyState = {
  phase: 'jump',
  jump: 0,
  dodge: 0,
  lane: 1,
  mark: 1,
  step: 0,
  gate: 0,
  note: 'Прыгни через дырку.',
  pose: 'idle',
  tick: 0,
  won: false,
};

const bump = (state: ObbyState, note: string, pose: Pose): ObbyState => ({
  ...state,
  note,
  pose,
  tick: state.tick + 1,
});

const reduce = (state: ObbyState, action: Action): ObbyState => {
  if (action.type === 'again') return { ...START, tick: state.tick + 1 };
  if (state.won) return state;

  if (action.type === 'fall' && state.phase === 'jump') {
    return bump(state, 'Плюх. Дырка глубже, чем выглядела.', 'fall');
  }

  if (action.type === 'jump' && state.phase === 'jump') {
    const jump = state.jump + 1;
    if (jump >= 2) {
      return {
        ...state,
        jump,
        phase: 'dodge',
        lane: 1,
        mark: 1,
        dodge: 0,
        note: 'Блоки сыпятся на твою клетку. Уйди в сторону.',
        pose: 'idle',
        tick: state.tick + 1,
      };
    }
    return { ...state, jump, note: 'Шире. Ещё раз.', pose: 'idle', tick: state.tick + 1 };
  }

  if (action.type === 'crushed' && state.phase === 'dodge' && state.lane === state.mark) {
    return bump(state, 'Прямо по макушке. Клетка рядом свободна.', 'hit');
  }

  if (action.type === 'dodge' && state.phase === 'dodge') {
    if (action.lane === state.mark) return bump(state, 'Прямо по макушке. Клетка рядом свободна.', 'hit');
    const dodge = state.dodge + 1;
    if (dodge >= 3) {
      return {
        ...state,
        lane: action.lane,
        dodge,
        phase: 'fork',
        note: 'Развилка. Мостик или камни — оба доведут до друга, играются по-разному.',
        pose: 'idle',
        tick: state.tick + 1,
      };
    }
    return {
      ...state,
      lane: action.lane,
      mark: action.lane,
      dodge,
      note: 'Мимо. Следующий блок уже над тобой.',
      pose: 'idle',
      tick: state.tick + 1,
    };
  }

  if (action.type === 'path' && state.phase === 'fork') {
    if (action.path === 'bridge') {
      return { ...state, phase: 'bridge', step: 0, note: 'Средняя доска треснула. Не наступай.', pose: 'idle', tick: state.tick + 1 };
    }
    return { ...state, phase: 'stones', step: 0, note: 'Два камня. Сначала ближний.', pose: 'idle', tick: state.tick + 1 };
  }

  if (action.type === 'plank' && state.phase === 'bridge') {
    if (action.index === 1) return bump(state, 'Хрусь. Эта доска была нарисованная.', 'fall');
    if (action.index === 2 && state.step === 0) return bump(state, 'Сначала ближняя доска.', 'idle');
    if (action.index === 0 && state.step === 0) {
      return { ...state, step: 1, note: 'Дальше через трещину, на дальнюю.', pose: 'jump', tick: state.tick + 1 };
    }
    if (action.index === 2 && state.step === 1) {
      return {
        ...state,
        phase: 'gate',
        gate: 0,
        note: 'Перекладина низко. Под ней прокатываются.',
        pose: 'idle',
        tick: state.tick + 1,
      };
    }
    return state;
  }

  if (action.type === 'stone' && state.phase === 'stones') {
    if (action.index === 1 && state.step === 0) return bump(state, 'До дальнего камня ещё шаг.', 'idle');
    if (action.index === 0 && state.step === 0) {
      return { ...state, step: 1, note: 'Теперь дальний.', pose: 'jump', tick: state.tick + 1 };
    }
    if (action.index === 1 && state.step === 1) {
      return {
        ...state,
        phase: 'gate',
        gate: 0,
        note: 'Перекладина низко. Под ней прокатываются.',
        pose: 'idle',
        tick: state.tick + 1,
      };
    }
    return state;
  }

  if (action.type === 'move' && state.phase === 'gate') {
    const roll = action.move === 'roll';
    if (state.gate === 0) {
      if (!roll) return bump(state, 'Прыжок встретился с палкой.', 'hit');
      return { ...state, gate: 1, note: 'Стена выше тебя. Её перепрыгивают.', pose: 'roll', tick: state.tick + 1 };
    }
    if (roll) return bump(state, 'Кувырок упёрся в кирпичи.', 'hit');
    return { ...state, phase: 'friend', note: 'Вот он. Хватай руку.', pose: 'leap', tick: state.tick + 1 };
  }

  if (action.type === 'hold' && state.phase === 'friend') {
    return { ...state, pose: 'held', note: 'Поймала!', tick: state.tick + 1 };
  }

  if (action.type === 'win') return { ...state, won: true, pose: 'held' };

  return state;
};

const LANES = ['Клетка слева', 'Клетка посередине', 'Клетка справа'] as const;

const Buddy = ({ friend = false }: { friend?: boolean }) => (
  <span className={cls(styles.buddy, friend && styles.friendBuddy)} aria-hidden="true">
    <span className={styles.arm} />
    <span className={styles.head} />
    <span className={styles.torso} />
    <span className={styles.legs}>
      <span />
      <span />
    </span>
  </span>
);

const progressIndex = (phase: Phase): number => {
  if (phase === 'jump') return 0;
  if (phase === 'dodge') return 1;
  if (phase === 'fork' || phase === 'bridge' || phase === 'stones') return 2;
  if (phase === 'gate') return 3;
  return 4;
};

export const RedHouse = ({ alreadyDone, onBack, onWin }: RedHouseProps) => {
  const sound = useSound();
  const reduced = usePrefersReducedMotion();
  const [state, dispatch] = useReducer(reduce, START);
  const [air, setAir] = useState<Pose>('idle');
  const stateRef = useRef(state);
  const busy = useRef(false);
  const wonSent = useRef(false);
  const airTimer = useRef<number | null>(null);
  stateRef.current = state;

  useEffect(
    () => () => {
      if (airTimer.current !== null) window.clearTimeout(airTimer.current);
    },
    [],
  );

  useEffect(() => {
    if (state.phase !== 'dodge' || state.won) return undefined;
    const wave = state.dodge;
    const aimed = state.mark;
    const id = window.setTimeout(() => {
      const now = stateRef.current;
      if (now.phase !== 'dodge' || now.dodge !== wave || now.lane !== aimed) return;
      dispatch({ type: 'crushed' });
    }, reduced ? 4200 : 2000);
    return () => window.clearTimeout(id);
  }, [reduced, state.dodge, state.mark, state.phase, state.won]);

  const handleJump = () => {
    if (state.phase !== 'jump' || busy.current) return;
    busy.current = true;
    setAir('jump');
    if (airTimer.current !== null) window.clearTimeout(airTimer.current);
    airTimer.current = window.setTimeout(() => {
      dispatch({ type: 'jump' });
      sound.play('correct');
      setAir('idle');
      busy.current = false;
    }, reduced ? 0 : 380);
  };

  const handleGap = () => {
    if (state.phase !== 'jump' || busy.current) return;
    setAir('fall');
    dispatch({ type: 'fall' });
    if (airTimer.current !== null) window.clearTimeout(airTimer.current);
    airTimer.current = window.setTimeout(() => setAir('idle'), reduced ? 0 : 460);
  };

  const handleLane = (lane: number) => {
    if (state.phase !== 'dodge') return;
    if (lane === state.mark) {
      dispatch({ type: 'dodge', lane });
      return;
    }
    dispatch({ type: 'dodge', lane });
    sound.play('correct');
  };

  const handlePath = (path: 'bridge' | 'stones') => {
    if (state.phase !== 'fork') return;
    dispatch({ type: 'path', path });
    sound.play('correct');
  };

  const handlePlank = (index: number) => {
    if (state.phase !== 'bridge') return;
    const before = state.step;
    dispatch({ type: 'plank', index });
    const moved = (index === 0 && before === 0) || (index === 2 && before === 1);
    if (moved) sound.play('correct');
  };

  const handleStone = (index: number) => {
    if (state.phase !== 'stones') return;
    const before = state.step;
    dispatch({ type: 'stone', index });
    if (index === before) sound.play('correct');
  };

  const handleMove = (move: 'roll' | 'leap') => {
    if (state.phase !== 'gate') return;
    const ok = (state.gate === 0 && move === 'roll') || (state.gate === 1 && move === 'leap');
    dispatch({ type: 'move', move });
    if (ok) sound.play('correct');
  };

  const handleGrab = () => {
    if (state.phase !== 'friend' || state.pose === 'held' || busy.current) return;
    busy.current = true;
    dispatch({ type: 'hold' });
    window.setTimeout(() => {
      if (wonSent.current) return;
      wonSent.current = true;
      dispatch({ type: 'win' });
      onWin();
      sound.play('reward');
    }, reduced ? 0 : 550);
  };

  const handleAgain = () => {
    busy.current = false;
    wonSent.current = false;
    setAir('idle');
    dispatch({ type: 'again' });
  };

  const here = progressIndex(state.phase);

  return (
    <HouseShell
      tone="red"
      kicker="Красный домик"
      title="Роблокс"
      lead="Илария, друг уже на финише. Маленький обби: дырки, падающие блоки и его рука в конце."
      alreadyDone={alreadyDone && !state.won}
      onBack={onBack}
    >
      {state.won ? (
        <WinBanner
          praise={PRAISE.red}
          detail="Друг пойман за руку. Обби ваш, можно пробежать ещё раз."
          onBack={onBack}
          onAgain={handleAgain}
        />
      ) : (
        <section className={styles.play}>
          <ol className={styles.trail} aria-label="Кусок обби">
            {['Дырки', 'Блоки', 'Путь', 'Ворота', 'Друг'].map((label, index) => (
              <li key={label} className={cls(index === here && styles.trailOn, index < here && styles.trailDone)}>
                {label}
              </li>
            ))}
          </ol>
          <p className={styles.note} role="status" data-testid="obby-note">
            {state.note}
          </p>
          <div
            className={styles.field}
            data-testid="obby-field"
            data-phase={state.phase}
            data-jumps={state.jump}
            data-dodge={state.dodge}
            data-gate={state.gate}
          >
            {state.phase === 'jump' && (
              <div className={cls(styles.course, state.jump === 1 && styles.courseWide)}>
                <div className={cls(styles.pad, styles.padRose)}>
                  <span className={cls(styles.rider, styles[air])} key={air}>
                    <Buddy />
                  </span>
                </div>
                <button type="button" className={styles.hole} onClick={handleGap} aria-label="Лава" data-testid="obby-gap" />
                <button
                  type="button"
                  className={cls(styles.pad, styles.padSky, styles.padButton)}
                  onClick={handleJump}
                  aria-label="Площадка за дыркой"
                  data-testid="obby-land"
                />
              </div>
            )}

            {state.phase === 'dodge' && (
              <div className={styles.lanes}>
                {[0, 1, 2].map((lane) => (
                  <button
                    key={lane}
                    type="button"
                    className={cls(styles.lane, lane === state.mark && styles.laneHot)}
                    onClick={() => handleLane(lane)}
                    aria-label={lane === state.mark ? `${LANES[lane]}, сюда падает блок` : LANES[lane]}
                    data-testid={`obby-lane-${lane}`}
                    data-danger={lane === state.mark ? 'yes' : 'no'}
                  >
                    {lane === state.mark && <span className={styles.cube} key={`cube-${state.dodge}`} />}
                    {lane === state.lane && (
                      <span className={cls(styles.rider, styles.laneRider, styles[state.pose])} key={state.tick}>
                        <Buddy />
                      </span>
                    )}
                  </button>
                ))}
              </div>
            )}

            {state.phase === 'fork' && (
              <div className={styles.fork}>
                <button type="button" className={styles.path} onClick={() => handlePath('bridge')} data-testid="obby-path-bridge">
                  <span className={styles.bridgeArt} aria-hidden="true">
                    <i />
                    <i className={styles.cracked} />
                    <i />
                  </span>
                  Мостик
                </button>
                <button type="button" className={styles.path} onClick={() => handlePath('stones')} data-testid="obby-path-stones">
                  <span className={styles.stoneArt} aria-hidden="true">
                    <i />
                    <i />
                  </span>
                  Камни
                </button>
              </div>
            )}

            {state.phase === 'bridge' && (
              <div className={styles.planks}>
                {[0, 1, 2].map((index) => (
                  <button
                    key={index}
                    type="button"
                    className={cls(styles.plank, index === 1 && styles.plankFake, state.step > 0 && index === 0 && styles.plankUsed)}
                    onClick={() => handlePlank(index)}
                    aria-label={index === 1 ? 'Треснувшая доска' : index === 0 ? 'Ближняя доска' : 'Дальняя доска'}
                    data-testid={`obby-plank-${index}`}
                    data-fake={index === 1 ? 'yes' : 'no'}
                  />
                ))}
                <span className={cls(styles.rider, styles.plankRider, styles[state.pose])} key={state.tick}>
                  <Buddy />
                </span>
              </div>
            )}

            {state.phase === 'stones' && (
              <div className={styles.stones}>
                {[0, 1].map((index) => (
                  <button
                    key={index}
                    type="button"
                    className={cls(styles.stone, state.step > index && styles.stoneUsed)}
                    onClick={() => handleStone(index)}
                    aria-label={index === 0 ? 'Ближний камень' : 'Дальний камень'}
                    data-testid={`obby-stone-${index}`}
                  />
                ))}
                <span className={cls(styles.rider, styles.stoneRider, state.step === 1 && styles.stoneRiderFar, styles[state.pose])} key={state.tick}>
                  <Buddy />
                </span>
              </div>
            )}

            {state.phase === 'gate' && (
              <div className={styles.gate}>
                <span className={cls(styles.rider, styles.gateRider, styles[state.pose])} key={state.tick}>
                  <Buddy />
                </span>
                {state.gate === 0 ? <span className={styles.bar} aria-hidden="true" /> : <span className={styles.wall} aria-hidden="true" />}
              </div>
            )}

            {state.phase === 'friend' && (
              <div className={styles.finish}>
                <span className={cls(styles.rider, styles.finishRider, styles[state.pose])} key={state.tick}>
                  <Buddy />
                </span>
                <button type="button" className={styles.friendHit} onClick={handleGrab} aria-label="Друг, схватить за руку" data-testid="obby-friend">
                  <Buddy friend />
                </button>
              </div>
            )}
          </div>

          {state.phase === 'jump' && (
            <button type="button" className={styles.action} onClick={handleJump} data-testid="obby-jump">
              Прыжок
            </button>
          )}
          {state.phase === 'gate' && (
            <div className={styles.moves}>
              <button type="button" className={styles.action} onClick={() => handleMove('roll')} data-testid="obby-roll">
                Кувырок
              </button>
              <button type="button" className={styles.action} onClick={() => handleMove('leap')} data-testid="obby-leap">
                Прыжок
              </button>
            </div>
          )}
          {state.phase === 'friend' && state.pose !== 'held' && (
            <button type="button" className={styles.action} onClick={handleGrab} data-testid="obby-grab">
              Хватай руку
            </button>
          )}
        </section>
      )}
    </HouseShell>
  );
};
