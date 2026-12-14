import { useCallback, useRef, useState } from 'react';
import { ClueModal } from '../components/ClueModal';
import { FinalGift } from '../components/FinalGift';
import { InteractiveRoom } from '../components/InteractiveRoom';
import { SceneFrame } from '../components/SceneFrame';
import { Toast } from '../components/Toast';
import { CLUES, CLUE_ORDER, HERRING_LINES } from '../data/clues';
import { COPY } from '../data/copy';
import { useSound } from '../hooks/useSound';
import type { HotspotId } from '../types';
import styles from './HomeScene.module.css';

type SceneProps = {
  alreadyDone: boolean;
  onExit: () => void;
  onComplete: () => void;
};

export const HomeScene = ({ alreadyDone, onExit, onComplete }: SceneProps) => {
  const sound = useSound();
  const [step, setStep] = useState(0);
  const [clue, setClue] = useState<string | null>(null);
  const [finale, setFinale] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const herringRef = useRef(0);
  const closingRef = useRef(false);

  const handleCloseToast = useCallback(() => setToast(null), []);

  const showToast = (text: string) => {
    herringRef.current += 1;
    setToast({ id: herringRef.current, text });
  };

  const handlePick = (id: HotspotId) => {
    if (finale || clue) return;
    if (id === 'sill' && step >= CLUE_ORDER.indexOf('sill')) {
      setToast(null);
      setFinale(true);
      onComplete();
      sound.play('chest');
      sound.play('gift');
      return;
    }
    const expected = CLUE_ORDER[step];
    if (id === expected && id !== 'sill') {
      const nextClue = CLUES[step];
      if (!nextClue) return;
      closingRef.current = false;
      setToast(null);
      setClue(nextClue.text);
      return;
    }
    const previous = CLUE_ORDER.indexOf(id);
    if (previous >= 0 && previous < step) {
      showToast(COPY.revisited);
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

  const sillStep = CLUE_ORDER.indexOf('sill');

  return (
    <SceneFrame title={COPY.secretTitle} onBack={onExit}>
      {alreadyDone && <p className={styles.replay}>{COPY.roomReplay}</p>}
      <InteractiveRoom guideSill={step >= sillStep && !finale} noteFresh={step === 0} onPick={handlePick} />
      {clue && <ClueModal text={clue} onClose={handleCloseClue} />}
      {finale && <FinalGift onVillage={onExit} />}
      {toast && !finale && <Toast text={toast.text} nonce={toast.id} onClose={handleCloseToast} />}
    </SceneFrame>
  );
};
