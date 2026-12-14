import { useEffect, useState } from 'react';
import { SoundControl } from './components/SoundControl';
import { StartScreen } from './components/StartScreen';
import { VillageMap } from './components/VillageMap';
import { COPY } from './data/copy';
import { useGameProgress } from './hooks/useGameProgress';
import { useTrialGuard } from './hooks/useTrialGuard';
import { usePrefersReducedMotion } from './hooks/usePrefersReducedMotion';
import { useSound } from './hooks/useSound';
import { HockeyScene } from './scenes/HockeyScene';
import { HomeScene } from './scenes/HomeScene';
import { MemoryScene } from './scenes/MemoryScene';
import { MinecraftScene } from './scenes/MinecraftScene';
import { SchoolScene } from './scenes/SchoolScene';
import { SnowExperience } from './snow/SnowExperience';
import { HOUSE_IDS, type HouseId } from './types';

type Screen = 'boot' | 'gate' | 'village' | HouseId;
type GatePhase = 'title' | 'zooming' | 'instruction';
type World = 'snow' | 'mark';

export const App = () => {
  const progress = useGameProgress();
  const sound = useSound();
  const reduced = usePrefersReducedMotion();
  const [screen, setScreen] = useState<Screen>('boot');
  const [phase, setPhase] = useState<GatePhase>('title');
  const [world, setWorld] = useState<World>('snow');

  useEffect(() => {
    document.title = world === 'snow' ? 'Снежная деревня Иларии' : COPY.shareTitle;
  }, [world]);

  useEffect(() => {
    if (!progress.ready || screen !== 'boot') return;
    setScreen(progress.started ? 'village' : 'gate');
  }, [progress.ready, progress.started, screen]);

  useEffect(() => {
    if (phase !== 'zooming') return undefined;
    const delay = reduced ? 0 : 1300;
    const id = window.setTimeout(() => setPhase('instruction'), delay);
    return () => window.clearTimeout(id);
  }, [phase, reduced]);

  const handleStart = () => {
    sound.play('bells');
    setPhase(reduced ? 'instruction' : 'zooming');
  };

  const handleEnterVillage = () => {
    sound.play('bells');
    progress.markStarted();
    setScreen('village');
  };

  const handleSelectHouse = (id: HouseId) => {
    if (id === 'secret' && !progress.secretUnlocked) return;
    if (id === 'secret') sound.play('bells');
    setScreen(id);
  };

  const inHouse = world === 'mark' && HOUSE_IDS.includes(screen as HouseId);
  const unfinished =
    world === 'mark' &&
    HOUSE_IDS.some((id) => !progress.completed[id]) &&
    (inHouse || HOUSE_IDS.some((id) => progress.completed[id]));
  const { release } = useTrialGuard(inHouse, unfinished);

  const handleExit = () => {
    release();
    setScreen('village');
  };

  const handleComplete = (id: HouseId) => {
    progress.markCompleted(id);
  };

  const handleOpenMark = () => setWorld('mark');
  const handleOpenSnow = () => setWorld('snow');

  return (
    <>
      <SoundControl />
      <div hidden={world !== 'snow'}>
        <SnowExperience visible={world === 'snow'} onMark={handleOpenMark} />
      </div>
      {world === 'mark' && screen === 'boot' && <div className="boot">{COPY.boot}</div>}
      {world === 'mark' && screen !== 'boot' && (
        <>
          <button type="button" className="btn btnSecondary toSnow" onClick={handleOpenSnow} data-testid="to-snow">
            К деревне Иларии
          </button>
          {screen === 'gate' && (
            <StartScreen
              phase={phase}
              reduced={reduced}
              completed={progress.completed}
              completedCount={progress.completedCount}
              secretUnlocked={progress.secretUnlocked}
              onStart={handleStart}
              onEnter={handleEnterVillage}
            />
          )}
          {screen === 'village' && (
            <VillageMap
              layout="explore"
              interactive
              completed={progress.completed}
              completedCount={progress.completedCount}
              secretUnlocked={progress.secretUnlocked}
              onSelect={handleSelectHouse}
            />
          )}
          {screen === 'minecraft' && (
            <MinecraftScene
              alreadyDone={progress.completed.minecraft}
              onExit={handleExit}
              onComplete={() => handleComplete('minecraft')}
            />
          )}
          {screen === 'hockey' && (
            <HockeyScene
              alreadyDone={progress.completed.hockey}
              onExit={handleExit}
              onComplete={() => handleComplete('hockey')}
            />
          )}
          {screen === 'school' && (
            <SchoolScene
              alreadyDone={progress.completed.school}
              onExit={handleExit}
              onComplete={() => handleComplete('school')}
            />
          )}
          {screen === 'memory' && (
            <MemoryScene
              alreadyDone={progress.completed.memory}
              onExit={handleExit}
              onComplete={() => handleComplete('memory')}
            />
          )}
          {screen === 'secret' && progress.secretUnlocked && (
            <HomeScene
              alreadyDone={progress.completed.secret}
              onExit={handleExit}
              onComplete={() => handleComplete('secret')}
            />
          )}
        </>
      )}
    </>
  );
};
