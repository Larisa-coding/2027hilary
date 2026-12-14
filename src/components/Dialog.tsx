import { useEffect, useRef, type ReactNode } from 'react';
import styles from './Dialog.module.css';

type DialogProps = {
  label: string;
  onClose: () => void;
  children: ReactNode;
  closeOnBackdrop?: boolean;
  testId?: string;
};

export const Dialog = ({ label, onClose, children, closeOnBackdrop = true, testId }: DialogProps) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const node = cardRef.current?.querySelector<HTMLElement>('[data-autofocus], button');
    node?.focus();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab') return;
      const root = cardRef.current;
      if (!root) return;
      const items = [...root.querySelectorAll<HTMLElement>('button, [href], [tabindex]:not([tabindex="-1"])')];
      const first = items[0];
      const last = items[items.length - 1];
      if (!first || !last) return;
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const handleBackdrop = () => {
    if (!closeOnBackdrop) return;
    onClose();
  };

  return (
    <div className={styles.backdrop} onClick={handleBackdrop} data-testid={testId}>
      <div
        className={styles.card}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        ref={cardRef}
        onClick={(event) => event.stopPropagation()}
      >
        {children}
      </div>
    </div>
  );
};
