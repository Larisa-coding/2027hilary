import { COPY } from '../data/copy';
import styles from './FinalGift.module.css';

type FinalGiftProps = {
  onVillage: () => void;
};

export const FinalGift = ({ onVillage }: FinalGiftProps) => {
  const handleVillage = () => onVillage();

  return (
    <div className={styles.overlay} role="dialog" aria-modal="true" aria-labelledby="final-title" data-testid="finale">
      <div className={styles.present} aria-hidden="true">
        <div className={styles.lid}>
          <span className={styles.bow} />
        </div>
        <div className={styles.box}>
          <span className={styles.ribbon} />
          <span className={styles.glow} />
        </div>
      </div>
      <h2 id="final-title" data-testid="final-title">
        {COPY.finalTitle}
      </h2>
      <p>{COPY.finalBody}</p>
      <p className={styles.real}>{COPY.finalReal}</p>
      <button type="button" className="btn" onClick={handleVillage} data-testid="final-return">
        {COPY.finaleButton}
      </button>
    </div>
  );
};
