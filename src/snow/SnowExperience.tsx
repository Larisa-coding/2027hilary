import { useState } from 'react';
import { type CottageId } from './cottages';
import { BlueHouse } from './magic/BlueHouse';
import { GreenHouse } from './memory/GreenHouse';
import { PurpleHouse } from './hunt/PurpleHouse';
import { RedHouse } from './robo/RedHouse';
import { SnowVillage } from './SnowVillage';
import { YellowHouse } from './tower/YellowHouse';

type SnowExperienceProps = {
  onMark: () => void;
};

const emptyDone = (): Record<CottageId, boolean> => ({
  red: false,
  blue: false,
  green: false,
  yellow: false,
  purple: false,
});

export const SnowExperience = ({ onMark }: SnowExperienceProps) => {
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
    return <RedHouse alreadyDone={done.red} onBack={handleBack} onWin={() => handleWin('red')} />;
  }
  if (house === 'blue') {
    return <BlueHouse alreadyDone={done.blue} onBack={handleBack} onWin={() => handleWin('blue')} />;
  }
  if (house === 'green') {
    return <GreenHouse alreadyDone={done.green} onBack={handleBack} onWin={() => handleWin('green')} />;
  }
  if (house === 'yellow') {
    return <YellowHouse alreadyDone={done.yellow} onBack={handleBack} onWin={() => handleWin('yellow')} />;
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
    />
  );
};
