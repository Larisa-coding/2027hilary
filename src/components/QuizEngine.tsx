import { useState, type ReactNode } from 'react';
import { COPY, questionLabel } from '../data/copy';
import type { Question } from '../types';
import { cls } from '../utils/cls';
import { useSound } from '../hooks/useSound';
import styles from './QuizEngine.module.css';

const LETTERS = ['А', 'Б', 'В', 'Г'] as const;

type QuizEngineProps = {
  questions: Question[];
  onCorrect: (index: number) => void;
  onFinished: () => void;
  renderIntro?: (index: number) => ReactNode;
  finishLabel?: string;
};

export const QuizEngine = ({ questions, onCorrect, onFinished, renderIntro, finishLabel }: QuizEngineProps) => {
  const sound = useSound();
  const [index, setIndex] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);

  const current = questions[index];
  if (!current) return null;

  const handlePick = (optionId: string) => {
    if (solved || missed.includes(optionId)) return;
    if (optionId !== current.correctId) {
      setMissed((prev) => [...prev, optionId]);
      setMessage(COPY.almost);
      setNote(current.wrongHint);
      return;
    }
    setSolved(true);
    setMessage(COPY.correct);
    setNote(current.correctNote);
    sound.play('correct');
    onCorrect(index);
  };

  const handleNext = () => {
    if (!solved) return;
    const last = index >= questions.length - 1;
    if (last) {
      onFinished();
      return;
    }
    setIndex((value) => value + 1);
    setMissed([]);
    setSolved(false);
    setMessage(null);
    setNote(null);
  };

  const last = index >= questions.length - 1;

  return (
    <section className={styles.quiz} aria-labelledby="quiz-question">
      <p className={styles.count}>{questionLabel(index + 1, questions.length)}</p>
      <div className={styles.dots} aria-hidden="true">
        {questions.map((question, dotIndex) => (
          <span
            key={question.id}
            className={cls(styles.dot, dotIndex < index && styles.dotDone, dotIndex === index && styles.dotNow)}
          />
        ))}
      </div>
      {renderIntro?.(index)}
      <h2 id="quiz-question" className={styles.prompt}>
        {current.prompt}
      </h2>
      <div className={styles.options} role="group" aria-label={current.prompt}>
        {current.options.map((option, optionIndex) => {
          const isMiss = missed.includes(option.id);
          const showRight = solved && option.id === current.correctId;
          return (
            <button
              key={option.id}
              type="button"
              className={cls(styles.option, isMiss && styles.miss, showRight && styles.right)}
              onClick={() => handlePick(option.id)}
              disabled={solved || isMiss}
              data-testid={`option-${option.id}`}
            >
              <span className={styles.letter}>{LETTERS[optionIndex]}</span>
              <span>{option.text}</span>
            </button>
          );
        })}
      </div>
      <div className={styles.feedback} role="status" aria-live="polite" data-testid="feedback">
        {message ? <p className={styles.kind}>{message}</p> : <p className={styles.hint}>{COPY.choose}</p>}
        {note && <p>{note}</p>}
      </div>
      {solved && (
        <button type="button" className="btn" onClick={handleNext} data-testid="next-step">
          {last ? (finishLabel ?? COPY.claim) : COPY.next}
        </button>
      )}
    </section>
  );
};
