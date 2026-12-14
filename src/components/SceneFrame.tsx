import type { ReactNode } from 'react';
import { COPY } from '../data/copy';
import styles from './SceneFrame.module.css';

type SceneFrameProps = {
  title: string;
  onBack: () => void;
  children: ReactNode;
};

export const SceneFrame = ({ title, onBack, children }: SceneFrameProps) => {
  const handleBack = () => onBack();

  return (
    <main className={styles.frame}>
      <header className={styles.header} data-testid="scene-bar">
        <button type="button" className="btn btnSecondary" onClick={handleBack} data-testid="back-village">
          {COPY.back}
        </button>
        <h1 className="sr-only">{title}</h1>
      </header>
      {children}
    </main>
  );
};
