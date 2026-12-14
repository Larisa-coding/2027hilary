import { useState } from 'react';
import { bulbsLabel, COPY } from '../data/copy';
import { QUIZZES } from '../data/questions';
import { QuizEngine } from '../components/QuizEngine';
import { RewardModal } from '../components/RewardModal';
import { SceneFrame } from '../components/SceneFrame';
import { useSound } from '../hooks/useSound';
import { cls } from '../utils/cls';
import styles from './SchoolScene.module.css';

type SceneProps = {
  alreadyDone: boolean;
  onExit: () => void;
  onComplete: () => void;
};

const quiz = QUIZZES.school;

export const SchoolScene = ({ alreadyDone, onExit, onComplete }: SceneProps) => {
  const sound = useSound();
  const [lit, setLit] = useState(0);
  const [reward, setReward] = useState(false);

  const total = quiz.questions.length;

  const handleCorrect = () => setLit((value) => Math.min(total, value + 1));

  const handleFinished = () => {
    sound.play('chest');
    sound.play('reward');
    onComplete();
    setReward(true);
  };

  return (
    <SceneFrame title={quiz.title} onBack={onExit}>
      <div className={styles.stage}>
        <div className={styles.classroom} aria-hidden="true">
          <span className={styles.window} />
          <span className={styles.board}>10 вопросов</span>
          <span className={styles.desk} />
          <span className={styles.deskMid} />
          <span className={styles.deskRight} />
        </div>
        <div className={styles.garland}>
          <span className={styles.wire} aria-hidden="true" />
          {Array.from({ length: total }, (_, index) => (
            <span
              key={index}
              className={cls(styles.bulb, index < lit && styles.on)}
              data-testid={`bulb-${index}`}
              data-on={index < lit ? 'true' : 'false'}
            />
          ))}
        </div>
        <p className="sr-only" aria-live="polite">
          {bulbsLabel(lit, total)}
        </p>
        <div className={styles.dock}>
          {alreadyDone && <p className={styles.replay}>{COPY.replayNote}</p>}
          {!reward && (
            <QuizEngine questions={quiz.questions} onCorrect={handleCorrect} onFinished={handleFinished} />
          )}
        </div>
      </div>
      {reward && (
        <RewardModal
          rewardId={quiz.rewardId}
          title={quiz.resultTitle}
          text={quiz.resultText}
          actionLabel={quiz.returnLabel}
          onAction={onExit}
        />
      )}
    </SceneFrame>
  );
};
