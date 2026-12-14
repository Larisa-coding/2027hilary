import { COPY } from '../data/copy';
import { Dialog } from './Dialog';

type ClueModalProps = {
  text: string;
  onClose: () => void;
};

export const ClueModal = ({ text, onClose }: ClueModalProps) => {
  const handleClose = () => onClose();

  return (
    <Dialog label={COPY.clueTitle} onClose={handleClose} testId="clue-dialog">
      <h2>{COPY.clueTitle}</h2>
      <p data-testid="clue-text">{text}</p>
      <button type="button" className="btn" onClick={handleClose} data-autofocus data-testid="clue-close">
        {COPY.understood}
      </button>
    </Dialog>
  );
};
