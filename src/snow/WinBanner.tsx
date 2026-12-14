import { SquishFace } from './SquishFace';
import styles from './WinBanner.module.css';

type WinBannerProps = {
  praise: string;
  detail: string;
  onBack: () => void;
  onAgain?: () => void;
  squish?: boolean;
};

export const WinBanner = ({ praise, detail, onBack, onAgain, squish = false }: WinBannerProps) => {
  const handleBack = () => onBack();
  const handleAgain = () => onAgain?.();

  return (
    <div className={styles.win} role="status" data-testid="win-banner">
      {squish ? <SquishFace color="#ff8fab" className={styles.face} title="Сквиш радуется" /> : <p className={styles.star}>★</p>}
      <h2>{praise}</h2>
      <p>{detail}</p>
      <button type="button" className={styles.back} onClick={handleBack} data-testid="praise-back">
        Назад в деревню
      </button>
      {onAgain && (
        <button type="button" className={styles.again} onClick={handleAgain}>
          Ещё раз
        </button>
      )}
    </div>
  );
};
