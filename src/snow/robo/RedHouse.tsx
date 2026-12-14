import { useMemo, useState } from 'react';
import { useSound } from '../../hooks/useSound';
import { cls } from '../../utils/cls';
import { HouseShell } from '../HouseShell';
import { shuffle } from '../shuffle';
import { WinBanner } from '../WinBanner';
import { ROBO_CHALLENGES, type RoboChallenge } from './challenges';
import styles from './RedHouse.module.css';

type RedHouseProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

const freshOrder = (challenge: RoboChallenge): string[] =>
  challenge.kind === 'order' ? shuffle(challenge.steps).map((step) => step.id) : [];

export const RedHouse = ({ alreadyDone, onBack, onWin }: RedHouseProps) => {
  const sound = useSound();
  const [index, setIndex] = useState(0);
  const [missed, setMissed] = useState<string[]>([]);
  const [picked, setPicked] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [won, setWon] = useState(false);
  const [orderSeed, setOrderSeed] = useState(0);

  const challenge = ROBO_CHALLENGES[index];
  const orderIds = useMemo(() => (challenge ? freshOrder(challenge) : []), [challenge, orderSeed]);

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

  const handlePick = (id: string, correctId: string, hint: string, praise: string) => {
    if (solved || missed.includes(id)) return;
    if (id !== correctId) {
      setMissed((prev) => [...prev, id]);
      setNote(hint);
      return;
    }
    finishRound(praise);
  };

  const handleOrder = (id: string) => {
    if (!challenge || challenge.kind !== 'order' || solved || picked.includes(id)) return;
    const expected = challenge.steps[picked.length]?.id;
    if (id !== expected) {
      setNote(challenge.hint);
      return;
    }
    const next = [...picked, id];
    setPicked(next);
    setNote(null);
    if (next.length === challenge.steps.length) finishRound(challenge.praise);
  };

  const handleNext = () => {
    if (!solved) return;
    const last = index >= ROBO_CHALLENGES.length - 1;
    if (last) {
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

  if (!challenge) return null;

  return (
    <HouseShell
      tone="red"
      kicker="Красный домик"
      title="РобоЛоги"
      lead="Хилари, вы с другом играете в РобоЛоги. У робота Пипа странный лог. Почини восемь записей — и уровень будет пройден."
      alreadyDone={alreadyDone && !won}
      onBack={onBack}
    >
      {won ? (
        <WinBanner
          title="Лог чистый"
          text="Пип дописал: «Хилари и друг — лучшая команда». Маленький сквиш-робот мигает лампочкой. Уровень пройден."
          onAgain={handleAgain}
        />
      ) : (
        <section className={styles.play} aria-labelledby="robo-prompt">
          <p className={styles.count}>
            Запись {index + 1} из {ROBO_CHALLENGES.length}
          </p>
          <h2 id="robo-prompt" className={styles.prompt}>
            {challenge.prompt}
          </h2>
          {challenge.kind === 'bug' && (
            <div className={styles.log} role="group" aria-label="Строки лога">
              {challenge.lines.map((line) => {
                const isMiss = missed.includes(line.id);
                const isRight = solved && line.id === challenge.correctId;
                return (
                  <button
                    key={line.id}
                    type="button"
                    className={cls(isMiss && styles.miss, isRight && styles.right)}
                    onClick={() => handlePick(line.id, challenge.correctId, challenge.hint, challenge.praise)}
                    disabled={solved || isMiss}
                    data-testid={`robo-${line.id}`}
                  >
                    {line.text}
                  </button>
                );
              })}
            </div>
          )}
          {challenge.kind === 'choice' && (
            <div className={styles.options} role="group" aria-label={challenge.prompt}>
              {challenge.options.map((option) => {
                const isMiss = missed.includes(option.id);
                const isRight = solved && option.id === challenge.correctId;
                return (
                  <button
                    key={option.id}
                    type="button"
                    className={cls(styles.option, isMiss && styles.miss, isRight && styles.right)}
                    onClick={() => handlePick(option.id, challenge.correctId, challenge.hint, challenge.praise)}
                    disabled={solved || isMiss}
                    data-testid={`robo-${option.id}`}
                  >
                    {option.text}
                  </button>
                );
              })}
            </div>
          )}
          {challenge.kind === 'order' && (
            <>
              <div className={styles.tape} aria-label="Собранный порядок">
                {picked.map((id, stepIndex) => {
                  const step = challenge.steps.find((item) => item.id === id);
                  return (
                    <span key={id} className={styles.chip}>
                      {stepIndex + 1}. {step?.text}
                    </span>
                  );
                })}
              </div>
              <div className={styles.steps} role="group" aria-label="Шаги">
                {orderIds.map((id) => {
                  const step = challenge.steps.find((item) => item.id === id);
                  if (!step) return null;
                  const used = picked.includes(id);
                  return (
                    <button
                      key={id}
                      type="button"
                      className={cls(styles.step, used && styles.used)}
                      onClick={() => handleOrder(id)}
                      disabled={used || solved}
                      data-testid={`robo-${id}`}
                    >
                      {step.text}
                    </button>
                  );
                })}
              </div>
            </>
          )}
          <p className={styles.note} role="status" data-testid="robo-note">
            {note ?? 'Нажми вариант. Неверный можно отложить и выбрать другой.'}
          </p>
          {solved && (
            <button type="button" className={styles.next} onClick={handleNext} data-testid="robo-next">
              {index >= ROBO_CHALLENGES.length - 1 ? 'Готово' : 'Дальше'}
            </button>
          )}
        </section>
      )}
    </HouseShell>
  );
};
