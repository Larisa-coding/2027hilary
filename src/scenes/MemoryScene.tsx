import { useCallback, useRef, useState } from 'react';
import { MemoryBoard } from '../components/MemoryBoard';
import { RewardModal } from '../components/RewardModal';
import { SceneFrame } from '../components/SceneFrame';
import { COPY } from '../data/copy';
import { useSound } from '../hooks/useSound';
import styles from './MemoryScene.module.css';

type SceneProps = {
  alreadyDone: boolean;
  onExit: () => void;
  onComplete: () => void;
};

export const MemoryScene = ({ alreadyDone, onExit, onComplete }: SceneProps) => {
  const sound = useSound();
  const [reward, setReward] = useState(false);
  const awarded = useRef(false);

  const handleSolved = useCallback(() => {
    if (awarded.current) return;
    awarded.current = true;
    sound.play('chest');
    sound.play('reward');
    onComplete();
    setReward(true);
  }, [onComplete, sound]);

  return (
    <SceneFrame title="МАРК, НАЙДИ ПАРЫ!" onBack={onExit}>
      {alreadyDone && <p className={styles.replay}>{COPY.replayNote}</p>}
      {!reward && <MemoryBoard onSolved={handleSolved} />}
      {reward && (
        <RewardModal
          rewardId="snowflake"
          title="МАРК, ВСЯ ДОСКА ОТКРЫТА!"
          text="Два Деда Мороза, две ёлки, снежинки, подарки, сани, звёзды, варежки и снеговики. Ты не оставил ни одной закрытой карточки. Снежный кристалл твой."
          actionLabel="ВЕРНУТЬСЯ В ДЕРЕВНЮ"
          onAction={onExit}
        />
      )}
    </SceneFrame>
  );
};
