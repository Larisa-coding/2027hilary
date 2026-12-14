import { useState } from 'react';
import { useSound } from '../../hooks/useSound';
import { cls } from '../../utils/cls';
import { HouseShell } from '../HouseShell';
import { SquishFace } from '../SquishFace';
import { WinBanner } from '../WinBanner';
import { HUNT_COPY, ROOMS, type RoomId } from './rooms';
import styles from './PurpleHouse.module.css';

type PurpleHouseProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

const PATH: RoomId[] = ['hall', 'kitchen', 'bedroom', 'bath'];

export const PurpleHouse = ({ alreadyDone, onBack, onWin }: PurpleHouseProps) => {
  const sound = useSound();
  const [room, setRoom] = useState<RoomId>('hall');
  const [step, setStep] = useState(0);
  const [clue, setClue] = useState(HUNT_COPY.start);
  const [found, setFound] = useState(false);

  const handleRoom = (id: RoomId) => setRoom(id);

  const handleObject = () => {
    if (found) return;
    if (room === 'hall') {
      if (step === 0) {
        setStep(1);
        setClue(HUNT_COPY.hallClue);
        sound.play('correct');
        return;
      }
      setClue(HUNT_COPY.hallAgain);
      return;
    }
    if (room === 'kitchen') {
      if (step < 1) {
        setClue(HUNT_COPY.kitchenEarly);
        return;
      }
      if (step === 1) {
        setStep(2);
        setClue(HUNT_COPY.kitchenClue);
        sound.play('correct');
        return;
      }
      setClue(HUNT_COPY.kitchenAgain);
      return;
    }
    if (room === 'bedroom') {
      if (step < 2) {
        setClue(HUNT_COPY.bedEarly);
        return;
      }
      if (step === 2) {
        setStep(3);
        setClue(HUNT_COPY.bedClue);
        sound.play('correct');
        return;
      }
      setClue(HUNT_COPY.bedAgain);
      return;
    }
    if (room === 'living') {
      setClue(HUNT_COPY.living);
      return;
    }
    if (step < 3) {
      setClue(HUNT_COPY.bathEarly);
      return;
    }
    setFound(true);
    setClue(HUNT_COPY.foundBody);
    onWin();
    sound.play('gift');
  };

  const handleAgain = () => {
    setRoom('hall');
    setStep(0);
    setClue(HUNT_COPY.start);
    setFound(false);
  };

  const current = ROOMS.find((item) => item.id === room);

  return (
    <HouseShell
      tone="purple"
      kicker="Сиреневый домик"
      title="Охота за подарком"
      lead="Подарок где-то в домике. Читай подсказки и ходи из комнаты в комнату. Гостиная умеет отвлекать."
      alreadyDone={alreadyDone && !found}
      onBack={onBack}
    >
      {found ? (
        <WinBanner title={HUNT_COPY.foundTitle} text={HUNT_COPY.foundBody} onAgain={handleAgain} />
      ) : (
        <>
          <p className={styles.path} aria-label="Путь подсказок">
            {PATH.map((id, index) => {
              const meta = ROOMS.find((item) => item.id === id);
              return (
                <span key={id} data-on={step > index}>
                  {index > 0 ? '→ ' : ''}
                  {meta?.title}
                </span>
              );
            })}
          </p>
          <p className={styles.clue} role="status" data-testid="hunt-clue">
            {clue}
          </p>
          <div className={styles.rooms} role="tablist" aria-label="Комнаты">
            {ROOMS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={item.id === room}
                className={cls(styles.room, item.id === room && styles.roomOn)}
                onClick={() => handleRoom(item.id)}
                data-testid={`room-${item.id}`}
              >
                {item.title}
              </button>
            ))}
          </div>
          <div className={styles.scene} data-testid="hunt-scene">
            <div className={cls(styles.art, styles[room])} aria-hidden="true">
              {room === 'hall' && (
                <>
                  <span className={cls(styles.prop, styles.door)} />
                  <span className={cls(styles.prop, styles.knob)} />
                  <span className={cls(styles.prop, styles.rug)} />
                  <span className={cls(styles.prop, styles.notePaper)} />
                </>
              )}
              {room === 'kitchen' && (
                <>
                  <span className={cls(styles.prop, styles.steam)} />
                  <span className={cls(styles.prop, styles.mug)} />
                  <span className={cls(styles.prop, styles.cookie)} />
                </>
              )}
              {room === 'bedroom' && (
                <>
                  <span className={cls(styles.prop, styles.bed)} />
                  <span className={cls(styles.prop, styles.pillow)} />
                  <span className={cls(styles.prop, styles.bedSquish)}>
                    <SquishFace color="#ff8fab" size={64} />
                  </span>
                </>
              )}
              {room === 'living' && (
                <>
                  <span className={cls(styles.prop, styles.lights)} />
                  <span className={cls(styles.prop, styles.sofaBack)} />
                  <span className={cls(styles.prop, styles.sofa)} />
                </>
              )}
              {room === 'bath' && (
                <>
                  <span className={cls(styles.prop, styles.mirror)} />
                  <span className={cls(styles.prop, styles.towel)} />
                  <span className={cls(styles.prop, styles.faucet)} />
                  <span className={cls(styles.prop, styles.tub)} />
                  <span className={cls(styles.prop, styles.water)} />
                  <span className={cls(styles.prop, styles.bubbles)} />
                </>
              )}
            </div>
            <button type="button" className={styles.object} onClick={handleObject} data-testid="hunt-object">
              {current?.objectLabel}
            </button>
          </div>
        </>
      )}
    </HouseShell>
  );
};
