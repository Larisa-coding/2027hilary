import { useEffect, useRef, useState } from 'react';
import { useSound } from '../../hooks/useSound';
import { cls } from '../../utils/cls';
import { HouseShell } from '../HouseShell';
import { PRAISE } from '../praise';
import { shuffle } from '../shuffle';
import { WinBanner } from '../WinBanner';
import { FACE_IDS, FACE_META, FaceArt, type FaceId } from './icons';
import styles from './GreenHouse.module.css';

type Card = {
  key: string;
  face: FaceId;
};

type GreenHouseProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

const deal = (): Card[] =>
  shuffle([...FACE_IDS, ...FACE_IDS]).map((face, index) => ({ key: `${face}-${index}`, face }));

export const GreenHouse = ({ alreadyDone, onBack, onWin }: GreenHouseProps) => {
  const sound = useSound();
  const [cards, setCards] = useState<Card[]>(deal);
  const [open, setOpen] = useState<string[]>([]);
  const [matched, setMatched] = useState<FaceId[]>([]);
  const [moves, setMoves] = useState(0);
  const [won, setWon] = useState(false);
  const [lock, setLock] = useState(false);
  const timer = useRef<number | null>(null);
  const wonSent = useRef(false);

  useEffect(
    () => () => {
      if (timer.current !== null) window.clearTimeout(timer.current);
    },
    [],
  );

  const handleFlip = (card: Card) => {
    if (won || lock || open.includes(card.key) || matched.includes(card.face)) return;
    const next = [...open, card.key];
    if (next.length > 2) return;
    setOpen(next);
    if (next.length < 2) return;
    setMoves((value) => value + 1);
    const [firstKey, secondKey] = next;
    const first = cards.find((item) => item.key === firstKey);
    const second = cards.find((item) => item.key === secondKey);
    if (!first || !second) return;
    if (first.face === second.face) {
      const faces = [...matched, first.face];
      setMatched(faces);
      setOpen([]);
      sound.play('correct');
      if (faces.length === FACE_IDS.length && !wonSent.current) {
        wonSent.current = true;
        setWon(true);
        onWin();
        sound.play('reward');
      }
      return;
    }
    setLock(true);
    timer.current = window.setTimeout(() => {
      setOpen([]);
      setLock(false);
    }, 700);
  };

  const handleAgain = () => {
    if (timer.current !== null) window.clearTimeout(timer.current);
    setCards(deal());
    setOpen([]);
    setMatched([]);
    setMoves(0);
    setWon(false);
    setLock(false);
  };

  return (
    <HouseShell
      tone="green"
      kicker="Зелёный домик"
      title="Мягкие пары"
      lead="Маленькие карточки. Найди пары: сквиш, луна, какао, звезда, варежка и ёлка."
      alreadyDone={alreadyDone && !won}
      onBack={onBack}
    >
      {won ? (
        <WinBanner
          praise={PRAISE.green}
          detail={`Все пары нашлись за ${moves} ходов. Зелёный домик тихо радуется.`}
          onBack={onBack}
          onAgain={handleAgain}
          squish
        />
      ) : (
        <>
          <p className={styles.meta}>
            <span>Пары: {matched.length} из {FACE_IDS.length}</span>
            <span>Ходы: {moves}</span>
          </p>
          <div className={styles.grid} data-testid="memory-grid">
            {cards.map((card) => {
              const faceUp = open.includes(card.key) || matched.includes(card.face);
              return (
                <button
                  key={card.key}
                  type="button"
                  className={cls(styles.card, matched.includes(card.face) && styles.locked)}
                  onClick={() => handleFlip(card)}
                  disabled={faceUp || lock}
                  aria-label={faceUp ? FACE_META[card.face].label : 'Закрытая карточка'}
                  data-testid={`card-${card.key}`}
                >
                  {faceUp ? <FaceArt id={card.face} className={styles.art} /> : <span className={styles.back} />}
                </button>
              );
            })}
          </div>
        </>
      )}
    </HouseShell>
  );
};
