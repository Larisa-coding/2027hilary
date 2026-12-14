import { SquishFace } from './SquishFace';
import styles from './WinBanner.module.css';

type WinBannerProps = {
  title: string;
  text: string;
  onAgain?: () => void;
};

export const WinBanner = ({ title, text, onAgain }: WinBannerProps) => {
  const handleAgain = () => onAgain?.();

  return (
    <div className={styles.win} role="status" data-testid="win-banner">
      <SquishFace color="#ff8fab" className={styles.face} title="Сквиш радуется" />
      <h2>{title}</h2>
      <p>{text}</p>
      {onAgain && (
        <button type="button" className={styles.again} onClick={handleAgain}>
          Ещё раз
        </button>
      )}
    </div>
  );
};
