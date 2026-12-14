import { useState } from 'react';
import { type CottageId } from './cottages';
import { PurpleHouse } from './hunt/PurpleHouse';
import { SnowVillage } from './SnowVillage';
import { BattleGame } from './xmas/battle/BattleGame';
import { MemoryGame } from './xmas/memory/MemoryGame';
import { SnakeGame } from './xmas/snake/SnakeGame';
import { TicGame } from './xmas/tic/TicGame';

type SnowExperienceProps = {
  onMark: () => void;
  visible: boolean;
};

const emptyDone = (): Record<CottageId, boolean> => ({
  red: false,
  blue: false,
  green: false,
  yellow: false,
  purple: false,
});

export const SnowExperience = ({ onMark, visible }: SnowExperienceProps) => {
  const [revealed, setRevealed] = useState(false);
  const [house, setHouse] = useState<CottageId | null>(null);
  const [done, setDone] = useState(emptyDone);

  const handleReveal = () => setRevealed(true);
  const handleOpen = (id: CottageId) => setHouse(id);
  const handleBack = () => setHouse(null);

  const handleWin = (id: CottageId) => {
    setDone((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  if (house === 'red') {
    return <SnakeGame alreadyDone={done.red} onBack={handleBack} onWin={() => handleWin('red')} />;
  }
  if (house === 'blue') {
    return <BattleGame alreadyDone={done.blue} onBack={handleBack} onWin={() => handleWin('blue')} />;
  }
  if (house === 'green') {
    return <MemoryGame alreadyDone={done.green} onBack={handleBack} onWin={() => handleWin('green')} />;
  }
  if (house === 'yellow') {
    return <TicGame alreadyDone={done.yellow} onBack={handleBack} onWin={() => handleWin('yellow')} />;
  }
  if (house === 'purple') {
    return <PurpleHouse alreadyDone={done.purple} onBack={handleBack} onWin={() => handleWin('purple')} />;
  }

  return (
    <SnowVillage
      revealed={revealed}
      done={done}
      onReveal={handleReveal}
      onOpen={handleOpen}
      onMark={onMark}
      visible={visible}
    />
  );
};
