import { useCallback, useState } from 'react';
import { COPY, progressLabel } from '../data/copy';
import { HOUSES } from '../data/houses';
import { HOUSE_IDS, type HouseId } from '../types';
import { cls } from '../utils/cls';
import { GiftsArt, LampArt, SledArt, SnowmanArt, TreeArt } from './HouseArt';
import { ProgressPanel } from './ProgressPanel';
import { Snowfall } from './Snowfall';
import { Toast } from './Toast';
import { VillageHouse } from './VillageHouse';
import { Dialog } from './Dialog';
import styles from './VillageMap.module.css';

type VillageMapProps = {
  layout: 'poster' | 'explore';
  interactive: boolean;
  completed: Record<HouseId, boolean>;
  completedCount: number;
  secretUnlocked: boolean;
  onSelect: (id: HouseId) => void;
};

const FLAKE_SPOTS = [
  { top: '4%', left: '18%' },
  { top: '6%', left: '62%' },
  { top: '3%', left: '42%' },
];

export const VillageMap = ({
  layout,
  interactive,
  completed,
  completedCount,
  secretUnlocked,
  onSelect,
}: VillageMapProps) => {
  const [panelOpen, setPanelOpen] = useState(false);
  const [lockedOpen, setLockedOpen] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);

  const handleSelect = (id: HouseId) => {
    if (!interactive) return;
    if (id === 'secret' && !secretUnlocked) {
      setLockedOpen(true);
      return;
    }
    onSelect(id);
  };

  const handleOpenPanel = () => setPanelOpen(true);
  const handleClosePanel = useCallback(() => setPanelOpen(false), []);
  const handleCloseLocked = () => setLockedOpen(false);
  const handleCloseToast = useCallback(() => setToast(null), []);

  const handleFlake = (index: number) => {
    setToast({ id: index + 1, text: COPY.snowflake });
  };

  const handleSnowman = () => {
    setToast({ id: 99, text: COPY.snowman });
  };

  return (
    <section className={cls(styles.wrap, layout === 'poster' && styles.poster)} aria-label={COPY.mission}>
      {layout === 'explore' && (
        <header className={styles.hud} data-testid="village-hud">
          <div className={styles.hudRow}>
            <div className={styles.titles}>
              <p className={styles.eyebrow}>{COPY.pageTitle}</p>
              <h1>{COPY.mission}</h1>
            </div>
            <p className={styles.progress} data-testid="progress-count" aria-label={progressLabel(completedCount)}>
              <span className={styles.progressFull}>{progressLabel(completedCount)}</span>
              <span className={styles.progressShort}>
                {completedCount}/{HOUSE_IDS.length}
              </span>
            </p>
            <button type="button" className="btn btnSecondary" onClick={handleOpenPanel} data-testid="achievements-button" aria-label={COPY.achievements}>
              <span className={styles.achieveFull}>{COPY.achievements}</span>
              <span className={styles.achieveShort}>Награды</span>
            </button>
          </div>
          <p className={styles.subtitle}>{COPY.villageSubtitle}</p>
        </header>
      )}

      <div className={cls(styles.scene, layout === 'poster' ? styles.scenePoster : styles.sceneExplore)}>
        <Snowfall />
        <span className={styles.moon} aria-hidden="true" />
        <div className={styles.ground} aria-hidden="true" />
        <div className={styles.driftA} aria-hidden="true" />
        <div className={styles.driftB} aria-hidden="true" />
        <div className={styles.driftC} aria-hidden="true" />
        <svg className={styles.pines} viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
          <polygon points="0,120 28,28 56,120" fill="#0c3324" />
          <polygon points="40,120 72,46 104,120" fill="#145c38" />
          <polygon points="900,120 934,20 968,120" fill="#0c3324" />
          <polygon points="948,120 980,40 1012,120" fill="#145c38" />
        </svg>
        <svg className={styles.paths} viewBox="0 0 1000 700" aria-hidden="true">
          <path d="M90 230 C 230 300, 340 250, 500 320 S 760 420, 930 250" />
          <path d="M120 520 C 280 470, 420 560, 690 500" />
          <ellipse cx="500" cy="430" rx="90" ry="28" />
          <g fill="#f7fbff">
            <ellipse cx="180" cy="280" rx="7" ry="4" transform="rotate(-20 180 280)" />
            <ellipse cx="210" cy="300" rx="7" ry="4" transform="rotate(18 210 300)" />
            <ellipse cx="250" cy="318" rx="7" ry="4" transform="rotate(-16 250 318)" />
            <ellipse cx="290" cy="330" rx="7" ry="4" transform="rotate(20 290 330)" />
            <ellipse cx="560" cy="500" rx="7" ry="4" transform="rotate(-12 560 500)" />
            <ellipse cx="600" cy="492" rx="7" ry="4" transform="rotate(14 600 492)" />
            <ellipse cx="640" cy="486" rx="7" ry="4" transform="rotate(-18 640 486)" />
          </g>
        </svg>

        {HOUSES.map((house) => (
          <div key={house.id} className={styles[`spot${house.id[0]?.toUpperCase()}${house.id.slice(1)}`]}>
            <VillageHouse
              id={house.id}
              title={house.title}
              hint={house.id === 'secret' && !secretUnlocked ? house.lockedHint : house.hint}
              done={completed[house.id]}
              locked={house.id === 'secret' && !secretUnlocked}
              interactive={interactive}
              onSelect={handleSelect}
            />
          </div>
        ))}

        <div className={styles.tree}>
          <TreeArt />
        </div>

        <div className={styles.decor} aria-hidden={!interactive}>
          <span className={styles.lampA}>
            <LampArt />
          </span>
          <span className={styles.lampB}>
            <LampArt />
          </span>
          {interactive ? (
            <button type="button" className={styles.snowman} onClick={handleSnowman} aria-label="Снеговик">
              <SnowmanArt />
            </button>
          ) : (
            <span className={styles.snowman}>
              <SnowmanArt />
            </span>
          )}
          <span className={styles.sled}>
            <SledArt />
          </span>
          <span className={styles.gifts}>
            <GiftsArt />
          </span>
        </div>

        {interactive &&
          FLAKE_SPOTS.map((spot, index) => (
            <button
              key={spot.left}
              type="button"
              className={styles.secretFlake}
              style={spot}
              aria-label="Тайная снежинка"
              data-testid={`secret-flake-${index}`}
              onClick={() => handleFlake(index)}
            >
              ❄
            </button>
          ))}
      </div>

      {panelOpen && (
        <ProgressPanel completed={completed} completedCount={completedCount} onClose={handleClosePanel} />
      )}

      {lockedOpen && (
        <Dialog label={COPY.lockedTitle} onClose={handleCloseLocked} testId="locked-dialog">
          <h2>{COPY.lockedTitle}</h2>
          <p data-testid="locked-message">{COPY.locked}</p>
          <button type="button" className="btn" onClick={handleCloseLocked} data-autofocus>
            {COPY.understood}
          </button>
        </Dialog>
      )}

      {toast && <Toast text={toast.text} nonce={toast.id} onClose={handleCloseToast} />}
    </section>
  );
};
