import { useCallback, useRef, useState, type ReactNode } from 'react';
import { ClueModal } from '../../components/ClueModal';
import {
  ArmchairArt,
  BookshelfArt,
  LampsArt,
  PlantsArt,
  RoomTreeArt,
  SofaArt,
  TableArt,
  TvArt,
  WardrobeArt,
  WindowArt,
} from '../../components/roomArt';
import { Toast } from '../../components/Toast';
import { useSound } from '../../hooks/useSound';
import { cls } from '../../utils/cls';
import { HouseShell } from '../HouseShell';
import { PRAISE } from '../praise';
import { WinBanner } from '../WinBanner';
import { CLUES, CLUE_ORDER, HERRING_LINES, HUNT_IDS, HUNT_LABELS, type HuntId } from './clues';
import styles from './PurpleHouse.module.css';

type PurpleHouseProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

const BathArt = ({ showGift }: { showGift: boolean }) => (
  <svg viewBox="0 0 220 110" aria-hidden="true">
    <path d="M28 48 h164 v18 c0 24-36 36-82 36 s-82-12-82-36 z" fill="#f7fbff" stroke="#7eb8d8" strokeWidth="4" />
    <ellipse cx="110" cy="50" rx="78" ry="16" fill="#bfe6ff" />
    <circle cx="78" cy="44" r="7" fill="#fff" opacity="0.9" />
    <circle cx="104" cy="38" r="5" fill="#fff" />
    <circle cx="126" cy="46" r="6" fill="#fff" opacity="0.85" />
    <circle cx="148" cy="40" r="4" fill="#fff" />
    <rect x="102" y="18" width="16" height="22" rx="4" fill="#c9d5e2" />
    {showGift && (
      <g>
        <rect x="132" y="22" width="36" height="24" rx="3" fill="#d64545" />
        <rect x="146" y="22" width="8" height="24" fill="#f3e2a4" />
        <rect x="132" y="30" width="36" height="6" fill="#f3e2a4" />
      </g>
    )}
  </svg>
);

const ART: Record<HuntId, (showGift: boolean) => ReactNode> = {
  sofa: () => <SofaArt />,
  table: () => <TableArt showNote />,
  tv: () => <TvArt />,
  tree: () => <RoomTreeArt />,
  bookshelf: () => <BookshelfArt />,
  armchair: () => <ArmchairArt />,
  window: () => <WindowArt />,
  plants: () => <PlantsArt />,
  wardrobe: () => <WardrobeArt />,
  lamp: () => <LampsArt />,
  bath: (showGift) => <BathArt showGift={showGift} />,
};

export const PurpleHouse = ({ alreadyDone, onBack, onWin }: PurpleHouseProps) => {
  const sound = useSound();
  const [step, setStep] = useState(0);
  const [clue, setClue] = useState<string | null>(null);
  const [found, setFound] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const herringRef = useRef(0);
  const closingRef = useRef(false);
  const bathStep = CLUE_ORDER.indexOf('bath');

  const handleCloseToast = useCallback(() => setToast(null), []);

  const showToast = (text: string) => {
    herringRef.current += 1;
    setToast({ id: herringRef.current, text });
  };

  const handlePick = (id: HuntId) => {
    if (found || clue) return;
    if (id === 'bath' && step >= bathStep) {
      setToast(null);
      setFound(true);
      onWin();
      sound.play('gift');
      return;
    }
    if (id === 'bath' && step < bathStep) {
      showToast('Сюда ещё рано. Сначала дочитай записки.');
      return;
    }
    const expected = CLUE_ORDER[step];
    if (id === expected && id !== 'bath') {
      const nextClue = CLUES[step];
      if (!nextClue) return;
      closingRef.current = false;
      setToast(null);
      setClue(nextClue);
      sound.play('correct');
      return;
    }
    const previous = CLUE_ORDER.indexOf(id);
    if (previous >= 0 && previous < step) {
      showToast('Эту записку ты уже читала.');
      return;
    }
    const line = HERRING_LINES[herringRef.current % HERRING_LINES.length] ?? HERRING_LINES[0];
    showToast(line);
  };

  const handleCloseClue = () => {
    if (closingRef.current) return;
    closingRef.current = true;
    setClue(null);
    setStep((value) => value + 1);
  };

  const latest = step === 0 ? 'На столе лежит записка. Нажми на неё.' : (CLUES[step - 1] ?? '');

  return (
    <HouseShell
      tone="purple"
      kicker="Сиреневый домик"
      title="Охота за подарком"
      lead="Одна комната. Тыкай в вещи и читай записки. Подарок появится только после последней."
      alreadyDone={alreadyDone && !found}
      onBack={onBack}
    >
      {found && (
        <WinBanner
          praise={PRAISE.purple}
          detail="Подарок всплыл в пене. Он ждёт тебя там, где часто много пены, — в настоящей ванной."
          onBack={onBack}
          squish
        />
      )}
      {!found && (
        <p className={styles.note} role="status" data-testid="hunt-clue">
          {latest}
        </p>
      )}
      <div className={styles.stage} data-testid="hunt-scene">
        <div className={styles.rug} aria-hidden="true" />
        {HUNT_IDS.map((id) => {
          const guided = !found && id === 'bath' && step >= bathStep;
          const fresh = !found && id === 'table' && step === 0;
          return (
            <button
              key={id}
              type="button"
              className={cls(styles.hotspot, styles[id], guided && styles.guided, fresh && styles.fresh)}
              onClick={() => handlePick(id)}
              aria-label={HUNT_LABELS[id]}
              data-testid={`spot-${id}`}
              data-gift={id === 'bath' && found ? 'yes' : undefined}
              disabled={found}
            >
              {ART[id](found && id === 'bath')}
              <span className={styles.caption}>{HUNT_LABELS[id]}</span>
              {guided && <span className={styles.arrow}>Сюда</span>}
            </button>
          );
        })}
      </div>
      {clue && <ClueModal text={clue} onClose={handleCloseClue} />}
      {toast && !found && <Toast text={toast.text} nonce={toast.id} onClose={handleCloseToast} />}
    </HouseShell>
  );
};
