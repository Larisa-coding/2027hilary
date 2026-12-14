import { COPY } from '../data/copy';
import type { RewardId } from '../types';
import { Dialog } from './Dialog';
import { RewardArt } from './RewardArt';
import styles from './RewardModal.module.css';

type RewardModalProps = {
  rewardId: RewardId;
  title: string;
  text: string;
  actionLabel: string;
  onAction: () => void;
};

export const RewardModal = ({ rewardId, title, text, actionLabel, onAction }: RewardModalProps) => {
  const handleAction = () => onAction();

  return (
    <Dialog label={title} onClose={handleAction} closeOnBackdrop={false} testId="reward-dialog">
      <div className={styles.chest} aria-hidden="true">
        <div className={styles.lid} />
        <div className={styles.base} />
        <div className={styles.prize}>
          <RewardArt id={rewardId} />
        </div>
      </div>
      <h2 data-testid="reward-title">{title}</h2>
      <p>{text}</p>
      <p className={styles.caption}>{COPY.rewardCaption[rewardId]}</p>
      <button type="button" className="btn" onClick={handleAction} data-autofocus data-testid="reward-return">
        {actionLabel}
      </button>
    </Dialog>
  );
};
