import { useCallback, useRef, useState } from 'react';
import { COPY } from '../data/copy';
import { useSound } from '../hooks/useSound';
import { VoxelPlot } from '../components/VoxelPlot';
import { RewardModal } from '../components/RewardModal';
import { SceneFrame } from '../components/SceneFrame';
import styles from './MinecraftScene.module.css';

type SceneProps = {
  alreadyDone: boolean;
  onExit: () => void;
  onComplete: () => void;
};

export const MinecraftScene = ({ alreadyDone, onExit, onComplete }: SceneProps) => {
  const sound = useSound();
  const [reward, setReward] = useState(false);
  const awarded = useRef(false);

  const handleReady = useCallback(() => {
    if (awarded.current) return;
    awarded.current = true;
    sound.play('chest');
    sound.play('reward');
    onComplete();
    setReward(true);
  }, [onComplete, sound]);

  return (
    <SceneFrame title="БЛОЧНЫЙ МИР" onBack={onExit}>
      <div className={styles.stage}>
        <div className={styles.world} aria-hidden="true">
          <span className={styles.peakA} />
          <span className={styles.peakB} />
          <span className={styles.peakC} />
          <span className={styles.oak} />
          <span className={styles.torch} />
          <span className={styles.chest} />
        </div>
        <p className={styles.banner} data-testid="palace-banner">
          ЗИМНИЙ ДВОРЕЦ
        </p>
        <div className={styles.dock}>
          {alreadyDone && <p className={styles.replay}>{COPY.replayNote}</p>}
          {!reward && <VoxelPlot onReady={handleReady} />}
        </div>
      </div>
      {reward && (
        <RewardModal
          rewardId="diamond"
          title="ЗИМНИЙ ДВОРЕЦ СТОИТ!"
          text="Каменные стены, снежная крыша, деревянная дверь, стеклянное окно и башня на месте. Алмазный кристалл твой, мастер блочного мира."
          actionLabel="ВЕРНУТЬСЯ В ДЕРЕВНЮ"
          onAction={onExit}
        />
      )}
    </SceneFrame>
  );
};
