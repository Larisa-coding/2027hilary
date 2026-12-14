import { useState } from 'react';
import { useSound } from '../../hooks/useSound';
import { cls } from '../../utils/cls';
import { HouseShell } from '../HouseShell';
import { shuffle } from '../shuffle';
import { SquishFace } from '../SquishFace';
import { WinBanner } from '../WinBanner';
import { TOWER_SQUISHES } from './sizes';
import styles from './YellowHouse.module.css';

type YellowHouseProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

const order = TOWER_SQUISHES.map((item) => item.id);

export const YellowHouse = ({ alreadyDone, onBack, onWin }: YellowHouseProps) => {
  const sound = useSound();
  const [deck, setDeck] = useState(() => shuffle(order));
  const [placed, setPlaced] = useState<string[]>([]);
  const [note, setNote] = useState<string | null>(null);
  const [shake, setShake] = useState<string | null>(null);
  const [won, setWon] = useState(false);

  const handleTap = (id: string) => {
    if (won || placed.includes(id)) return;
    const expected = order[placed.length];
    if (id !== expected) {
      const item = TOWER_SQUISHES.find((squish) => squish.id === id);
      setNote(`${item?.name ?? 'Этот'} пока рано. Снизу нужен самый большой из оставшихся.`);
      setShake(id);
      window.setTimeout(() => setShake((current) => (current === id ? null : current)), 360);
      return;
    }
    const next = [...placed, id];
    setPlaced(next);
    setNote(null);
    sound.play('correct');
    if (next.length === order.length) {
      setWon(true);
      onWin();
      sound.play('reward');
    }
  };

  const handleAgain = () => {
    setDeck(shuffle(order));
    setPlaced([]);
    setNote(null);
    setShake(null);
    setWon(false);
  };

  const stack = [...placed].reverse();

  return (
    <HouseShell
      tone="yellow"
      kicker="Жёлтый домик"
      title="Башня сквишей"
      lead="Собери башню снизу вверх: сначала самый большой, на макушке — кроха. Нажимай по одному."
      alreadyDone={alreadyDone && !won}
      onBack={onBack}
    >
      {won ? (
        <WinBanner
          title="Башня стоит"
          text="Пять сквишей друг на друге, и никто не сплющился. Победа мягкая и высокая."
          onAgain={handleAgain}
        />
      ) : (
        <>
          <p className={styles.note} role="status" data-testid="tower-note">
            {note ??
              (placed.length === 0
                ? 'Этаж 1 из 5. Снизу ставь самого большого.'
                : `Этаж ${placed.length + 1} из ${order.length}. Дальше — следующий по размеру.`)}
          </p>
          <div className={styles.layout}>
            <div className={styles.tower} aria-label="Башня">
              {stack.map((id) => {
                const item = TOWER_SQUISHES.find((squish) => squish.id === id);
                if (!item) return null;
                return <SquishFace key={id} color={item.color} className={styles.face} size={item.size} title={item.name} />;
              })}
              <div className={styles.base} />
            </div>
            <div className={styles.tray}>
              {deck.map((id) => {
                const item = TOWER_SQUISHES.find((squish) => squish.id === id);
                if (!item || placed.includes(id)) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    className={cls(styles.squish, shake === id && styles.shake)}
                    onClick={() => handleTap(id)}
                    data-testid={`tower-${id}`}
                  >
                    <SquishFace color={item.color} className={styles.face} size={item.size} />
                    <span>{item.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}
    </HouseShell>
  );
};
