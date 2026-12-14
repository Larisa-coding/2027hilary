import { useCallback, useState } from 'react';
import { HOUSE_IDS, type HouseId, type ProgressState } from '../types';

const defaultState = (): ProgressState => ({
  started: false,
  completed: {
    minecraft: false,
    hockey: false,
    school: false,
    memory: false,
    secret: false,
  },
});

export const useGameProgress = () => {
  const [state, setState] = useState<ProgressState>(defaultState);

  const markStarted = useCallback(() => {
    setState((prev) => ({ ...prev, started: true }));
  }, []);

  const markCompleted = useCallback((id: HouseId) => {
    setState((prev) => {
      if (prev.completed[id]) return prev;
      return {
        ...prev,
        completed: { ...prev.completed, [id]: true },
      };
    });
  }, []);

  const completedCount = HOUSE_IDS.filter((id) => state.completed[id]).length;
  const secretUnlocked =
    state.completed.minecraft && state.completed.hockey && state.completed.school && state.completed.memory;

  return {
    ready: true,
    started: state.started,
    completed: state.completed,
    completedCount,
    secretUnlocked,
    markStarted,
    markCompleted,
  };
};
