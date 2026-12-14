import { useMemo, useState } from 'react';
import { useSound } from '../../hooks/useSound';
import { cls } from '../../utils/cls';
import { HouseShell } from '../HouseShell';
import { PRAISE } from '../praise';
import { shuffle } from '../shuffle';
import { WinBanner } from '../WinBanner';
import { HP_TASKS, type HpTask } from './tasks';
import styles from './YellowHouse.module.css';

type YellowHouseProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

const freshOrder = (task: HpTask): string[] => (task.kind === 'order' ? shuffle(task.steps).map((step) => step.id) : []);

export const YellowHouse = ({ alreadyDone, onBack, onWin }: YellowHouseProps) => {
  const sound = useSound();
  const [index, setIndex] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  const [orderSeed, setOrderSeed] = useState(0);

  const task = HP_TASKS[index];
  const orderIds = useMemo(() => (task ? freshOrder(task) : []), [task, orderSeed]);

  const resetRound = () => {
    setMissed([]);
    setPicked([]);
    setSolved(false);
    setNote(null);
  };

  const finishRound = (praise: string) => {
    setSolved(true);
    setNote(praise);
    sound.play('correct');
  };

  const handlePick = (id: string) => {
    if (!task || task.kind !== 'choice' || solved || missed.includes(id)) return;
    if (id !== task.correctId) {
      setMissed((prev) => [...prev, id]);
      setNote(task.hint);
      return;
    }
    finishRound(task.praise);
  };

  const handleOrder = (id: string) => {
    if (!task || task.kind !== 'order' || solved || picked.includes(id)) return;
    const expected = task.steps[picked.length]?.id;
    if (id !== expected) {
      setNote(task.hint);
      return;
    }
    const next = [...picked, id];
    setPicked(next);
    setNote(null);
    if (next.length === task.steps.length) finishRound(task.praise);
  };

  const handleNext = () => {
    if (!solved) return;
    if (index >= HP_TASKS.length - 1) {
      setWon(true);
      onWin();
      sound.play('reward');
      return;
    }
    setIndex((value) => value + 1);
    setOrderSeed((value) => value + 1);
    resetRound();
  };

  const handleAgain = () => {
    setWon(false);
    setIndex(0);
    setOrderSeed((value) => value + 1);
    resetRound();
  };

  if (!task) return null;

  return (
    <HouseShell
      tone="yellow"
      kicker="Жёлтый домик"
      title="Волшебная школа"
      lead="Семь коротких заданий. Смотри на картинки и нажимай ответ."
      alreadyDone={alreadyDone && !won}
      onBack={onBack}
    >
      {won ? (
        <WinBanner
          praise={PRAISE.yellow}
          detail="Семь заданий школы волшебников позади. Шляпа была бы довольна."
          onBack={onBack}
          onAgain={handleAgain}
        />
      ) : (
        <section className={styles.play} aria-labelledby="hp-prompt">
          <p className={styles.count}>
            Задание {index + 1} из {HP_TASKS.length}
          </p>
          {task.image && <img className={styles.photo} src={task.image} alt={task.imageAlt ?? ''} />}
          <h2 id="hp-prompt" className={styles.prompt}>
            {task.prompt}
          </h2>
          {task.kind === 'choice' && (
            <div className={styles.options} role="group" aria-label={task.prompt}>
              {task.options.map((option) => {
                const isMiss = missed.includes(option.id);
                const isRight = solved && option.id === task.correctId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={cls(styles.option, isMiss && styles.miss, isRight && styles.right)}
                    style={option.color ? { background: option.color, color: '#2a1c04' } : undefined}
                    onClick={() => handlePick(option.id)}
                    disabled={solved || isMiss}
                    data-testid={`hp-${option.id}`}
                  >
                    {option.text}
                  </button>
                );
              })}
            </div>
          )}
          {task.kind === 'order' && (
            <>
              <div className={styles.tape} aria-label="Собранный порядок">
                {picked.map((id, stepIndex) => {
                  const step = task.steps.find((item) => item.id === id);
                  return (
                    <span key={id} className={styles.chip}>
                      {stepIndex + 1}. {step?.text}
                    </span>
                  );
                })}
              </div>
              <div className={styles.options}>
                {orderIds.map((id) => {
                  const step = task.steps.find((item) => item.id === id);
                  if (!step) return null;
                  return (
                    <button
                      key={id}
                      type="button"
                      className={cls(styles.option, picked.includes(id) && styles.used)}
                      onClick={() => handleOrder(id)}
                      disabled={picked.includes(id) || solved}
                      data-testid={`hp-${id}`}
                    >
                      {step.text}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <p className={styles.note} role="status">
            {note ?? 'Выбери ответ. Неверный можно отложить.'}
          </p>
          {solved && (
            <button type="button" className={styles.next} onClick={handleNext} data-testid="hp-next">
              {index >= HP_TASKS.length - 1 ? 'Готово' : 'Дальше'}
            </button>
          )}
          <p className={styles.credit}>
            Картинки с Викисклада: платформа и шляпа — CC0, сова (Rhododendrites) и палочка (Rix Morales) — CC BY-SA
            4.0, замок Алник (Bob Whitehead) — CC BY 2.0.
          </p>
        </section>
      )}
    </HouseShell>
  );
};
