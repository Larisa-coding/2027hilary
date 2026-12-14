import { useRef, useState } from 'react';
import { PAIR_NAMES, PAIRS, PairArt, type PairId } from './MemoryArt';
import styles from './MemoryBoard.module.css';

type MemoryBoardProps = {
  onSolved: () => void;
};

type Card = { uid: string; pair: PairId };

const shuffle = (cards: Card[]): Card[] => {
  const next = [...cards];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = next[i];
    next[i] = next[j] as Card;
    next[j] = swap as Card;
  }
  return next;
};

const deal = (): Card[] =>
  shuffle(
    PAIRS.flatMap((pair) => [
      { uid: `${pair}-a`, pair },
      { uid: `${pair}-b`, pair },
    ]),
  );

export const MemoryBoard = ({ onSolved }: MemoryBoardProps) => {
  const [deck] = useState(deal);
  const [up, setUp] = useState<number[]>([]);
  const [matched, setMatched] = useState<PairId[]>([]);
  const [locked, setLocked] = useState(false);
  const solved = useRef(false);

  const handleFlip = (index: number) => {
    if (locked) return;
    const card = deck[index];
    if (!card || matched.includes(card.pair) || up.includes(index)) return;
    const next = [...up, index];
    if (next.length < 2) {
      setUp(next);
      return;
    }
    const first = deck[next[0] ?? -1];
    const second = deck[next[1] ?? -1];
    if (!first || !second) return;
    if (first.pair === second.pair) {
      setUp([]);
      setMatched((prev) => {
        const done = [...prev, first.pair];
        if (done.length === PAIRS.length && !solved.current) {
          solved.current = true;
          onSolved();
        }
        return done;
      });
      return;
    }
    setUp(next);
    setLocked(true);
    window.setTimeout(() => {
      setUp([]);
      setLocked(false);
    }, 700);
  };

  return (
    <div className={styles.wrap}>
      <p className={styles.count} data-testid="pairs-found">
        Пар найдено: {matched.length} из 8
      </p>
      <div className={styles.board} data-testid="memory-board">
        {deck.map((card, index) => {
          const open = up.includes(index) || matched.includes(card.pair);
          return (
            <button
              key={card.uid}
              type="button"
              className={open ? styles.open : styles.card}
              data-testid={`card-${index}`}
              data-open={open ? 'true' : 'false'}
              aria-pressed={open}
              aria-label={open ? PAIR_NAMES[card.pair] : 'Закрытая карточка'}
              onClick={() => handleFlip(index)}
            >
              {open ? <PairArt id={card.pair} /> : <span className={styles.back}>❄</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
};
