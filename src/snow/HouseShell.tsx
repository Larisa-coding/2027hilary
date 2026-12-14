import type { ReactNode } from 'react';
import type { CottageId } from './cottages';
import styles from './HouseShell.module.css';

type HouseShellProps = {
  tone: CottageId;
  kicker: string;
  title: string;
  lead: string;
  alreadyDone: boolean;
  onBack: () => void;
  children: ReactNode;
};

export const HouseShell = ({ tone, kicker, title, lead, alreadyDone, onBack, children }: HouseShellProps) => {
  const handleBack = () => onBack();

  return (
    <main className={styles.shell} data-tone={tone}>
      <header className={styles.header}>
        <button type="button" className={styles.back} onClick={handleBack} data-testid="back-village">
          Назад в деревню
        </button>
        <p className={styles.kicker}>{kicker}</p>
        <h1 className={styles.title}>{title}</h1>
      </header>
      <div className={styles.body}>
        <p className={styles.lead}>{lead}</p>
        {alreadyDone && <p className={styles.replay}>Это уже зачтено. Можно пройти ещё раз — просто так.</p>}
        {children}
      </div>
    </main>
  );
};
