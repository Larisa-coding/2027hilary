import { useCallback, useState } from 'react';
import { COPY } from '../data/copy';
import { PLAYER_CARDS } from '../data/players';
import { QuizEngine } from '../components/QuizEngine';
import { RewardModal } from '../components/RewardModal';
import { SceneFrame } from '../components/SceneFrame';
import { SkateGame } from '../components/SkateGame';
import { useSound } from '../hooks/useSound';
import styles from './HockeyScene.module.css';

type SceneProps = {
  alreadyDone: boolean;
  onExit: () => void;
  onComplete: () => void;
};

export const HockeyScene = ({ alreadyDone, onExit, onComplete }: SceneProps) => {
  const sound = useSound();
  const [phase, setPhase] = useState<'cards' | 'skate' | 'reward'>('cards');

  const handleCardsDone = () => setPhase('skate');

  const handleGoal = useCallback(() => {
    sound.play('correct');
    sound.play('reward');
    onComplete();
    setPhase('reward');
  }, [onComplete, sound]);

  return (
    <SceneFrame title="МАРК, ПОКАЖИ, ЧТО ТЫ ЗНАЕШЬ О ХОККЕЕ!" onBack={onExit}>
      {alreadyDone && <p className={styles.replay}>{COPY.replayNote}</p>}
      {phase === 'cards' && (
        <div className={styles.stage}>
          <div className={styles.crowd} aria-hidden="true">
            <span className={styles.skaterA} />
            <span className={styles.skaterB} />
            <span className={styles.skaterC} />
          </div>
          <div className={styles.dock}>
            <QuizEngine
              questions={PLAYER_CARDS.map((card) => card.question)}
              onCorrect={() => undefined}
              onFinished={handleCardsDone}
              finishLabel="НА ЛЁД!"
              renderIntro={(index) => {
                const card = PLAYER_CARDS[index];
                if (!card) return null;
                return (
                  <article className={styles.card} data-testid={`player-card-${card.id}`}>
                    {card.photo ? (
                      <img src={card.photo} alt={card.name ?? 'Хоккеист'} />
                    ) : (
                      <svg viewBox="0 0 160 90" aria-hidden="true">
                        <rect width="160" height="90" fill="#e7f6ff" />
                        <rect y="40" width="160" height="8" fill="#c44545" />
                        <rect x="48" width="6" height="90" fill="#2f6fbf" />
                        <rect x="106" width="6" height="90" fill="#2f6fbf" />
                      </svg>
                    )}
                    {card.name && <p className={styles.playerName}>{card.name}</p>}
                    {card.credit && card.creditHref && (
                      <a className={styles.credit} href={card.creditHref} target="_blank" rel="noreferrer">
                        {card.credit}
                      </a>
                    )}
                  </article>
                );
              }}
            />
          </div>
        </div>
      )}
      {phase === 'skate' && <SkateGame onGoal={handleGoal} />}
      {phase === 'reward' && (
        <RewardModal
          rewardId="puck"
          title="ГОЛ! МАРК — ЧЕМПИОН ЛЕДОВОЙ АРЕНЫ!"
          text="Ты разобрал сложные карточки, обвёл помехи джойстиком и забил в светящиеся ворота. Золотая шайба твоя."
          actionLabel="ВОЗВРАЩАЕМСЯ В ДЕРЕВНЮ"
          onAction={onExit}
        />
      )}
    </SceneFrame>
  );
};
