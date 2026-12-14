import { COPY } from '../data/copy';
import type { HouseId } from '../types';
import { cls } from '../utils/cls';
import { VillageMap } from './VillageMap';
import styles from './StartScreen.module.css';

type GatePhase = 'title' | 'zooming' | 'instruction';

type StartScreenProps = {
  phase: GatePhase;
  reduced: boolean;
  completed: Record<HouseId, boolean>;
  completedCount: number;
  secretUnlocked: boolean;
  onStart: () => void;
  onEnter: () => void;
};

export const StartScreen = ({
  phase,
  reduced,
  completed,
  completedCount,
  secretUnlocked,
  onStart,
  onEnter,
}: StartScreenProps) => {
  const zoomed = !reduced && phase !== 'title';

  const handleStart = () => onStart();
  const handleEnter = () => onEnter();

  return (
    <div className={styles.screen}>
      <div className={cls(styles.zoom, zoomed && styles.zoomed)}>
        <VillageMap
          layout="poster"
          interactive={false}
          completed={completed}
          completedCount={completedCount}
          secretUnlocked={secretUnlocked}
          onSelect={() => undefined}
        />
      </div>

      {phase === 'title' && (
        <div className={styles.hero}>
          <div className={styles.panel}>
            <p className={styles.kicker}>{COPY.pageTitle}</p>
            <h1>{COPY.startTitle}</h1>
            <p className={styles.sub}>{COPY.startSubtitle}</p>
            <button type="button" className="btn" onClick={handleStart} data-testid="start-button">
              {COPY.startButton}
            </button>
          </div>
        </div>
      )}

      {phase === 'zooming' && <p className="sr-only">Приближаем деревню</p>}

      {phase === 'instruction' && (
        <div className={styles.card} role="dialog" aria-modal="true" aria-labelledby="enter-title">
          <h2 id="enter-title">{COPY.instructionTitle}</h2>
          <p>{COPY.instruction}</p>
          <button type="button" className="btn" onClick={handleEnter} data-testid="enter-village">
            {COPY.enterVillage}
          </button>
        </div>
      )}
    </div>
  );
};
