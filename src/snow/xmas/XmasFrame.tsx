import { useState, type ReactNode, type RefObject } from 'react';
import { PRAISE } from '../praise';
import type { CottageId } from '../cottages';
import { WinBanner } from '../WinBanner';
import { setXmasMuted } from './audio';
import styles from './XmasFrame.module.css';

type XmasFrameProps = {
  title: string;
  scoreLabel: string;
  score: number;
  seconds: number;
  hint: string;
  cottage: CottageId;
  detail: string;
  alreadyDone: boolean;
  won: boolean;
  lost: boolean;
  lossText: string;
  canvasRef: RefObject<HTMLCanvasElement | null>;
  onBack: () => void;
  onRestart: () => void;
  tools?: ReactNode;
  joystick?: ReactNode;
};

const formatTime = (seconds: number) => {
  const mins = Math.floor(seconds / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return `${mins}:${rest}`;
};

export const XmasFrame = ({
  title,
  scoreLabel,
  score,
  seconds,
  hint,
  cottage,
  detail,
  alreadyDone,
  won,
  lost,
  lossText,
  canvasRef,
  onBack,
  onRestart,
  tools,
  joystick,
}: XmasFrameProps) => {
  const [muted, setMuted] = useState(false);

  const handleMute = () => {
    const next = !muted;
    setMuted(next);
    setXmasMuted(next);
  };

  const handleBack = () => onBack();
  const handleRestart = () => onRestart();

  return (
    <main className={styles.screen}>
      <header className={styles.top}>
        <p className={styles.stat} data-testid="xmas-score">
          {scoreLabel} {score}
        </p>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.stat} data-testid="xmas-timer">
          {formatTime(seconds)}
        </p>
        <button type="button" className={styles.mute} onClick={handleMute} aria-label={muted ? 'Включить звук' : 'Выключить звук'} data-testid="xmas-mute">
          {muted ? 'Тихо' : 'Звук'}
        </button>
      </header>
      <p className={styles.hint}>{hint}</p>
      {alreadyDone && !won && <p className={styles.replay}>Это уже зачтено. Можно сыграть ещё раз.</p>}
      <div className={styles.stage}>
        <div className={styles.frame}>
          {tools && <div className={styles.tools}>{tools}</div>}
          <canvas ref={canvasRef} data-testid="xmas-canvas" />
          {joystick}
          {(won || lost) && (
            <div className={styles.overlay}>
              {won ? (
                <WinBanner praise={PRAISE[cottage]} detail={detail} onBack={onBack} onAgain={onRestart} />
              ) : (
                <div className={styles.loss} role="status" data-testid="xmas-loss">
                  <p>{lossText}</p>
                  <button type="button" className={styles.btn} onClick={handleRestart}>
                    Ещё раз
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className={styles.actions}>
        <button type="button" className={styles.btn} onClick={handleRestart} data-testid="xmas-restart">
          Заново
        </button>
        <button type="button" className={`${styles.btn} ${styles.back}`} onClick={handleBack} data-testid="back-village">
          Назад в деревню
        </button>
      </div>
    </main>
  );
};
