import { useEffect } from 'react';
import { COPY } from '../data/copy';
import styles from './Toast.module.css';

type ToastProps = {
  text: string;
  nonce: number;
  onClose: () => void;
};

export const Toast = ({ text, nonce, onClose }: ToastProps) => {
  useEffect(() => {
    const id = window.setTimeout(onClose, 4200);
    return () => window.clearTimeout(id);
  }, [nonce, onClose]);

  return (
    <div className={styles.toast} role="status">
      <p>{text}</p>
      <button type="button" className="btn btnSecondary" onClick={onClose}>
        {COPY.close}
      </button>
    </div>
  );
};
