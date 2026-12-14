import { useEffect, useRef } from 'react';

const LOCK = { questLock: true };

export const useTrialGuard = (active: boolean, unfinished: boolean) => {
  const leavingRef = useRef(false);

  useEffect(() => {
    document.documentElement.classList.toggle('trial-lock', active);
    return () => {
      if (active) document.documentElement.classList.remove('trial-lock');
    };
  }, [active]);

  useEffect(() => {
    if (!active) return undefined;
    leavingRef.current = false;
    if (!history.state?.questLock) history.pushState(LOCK, '');

    const relock = () => {
      if (leavingRef.current || history.state?.questLock) return;
      history.pushState(LOCK, '');
    };

    let frame = 0;
    const handlePop = () => {
      relock();
      frame = window.requestAnimationFrame(relock);
    };

    window.addEventListener('popstate', handlePop);
    return () => {
      window.removeEventListener('popstate', handlePop);
      window.cancelAnimationFrame(frame);
    };
  }, [active]);

  useEffect(() => {
    if (!unfinished) return undefined;
    const handleLeave = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };
    window.addEventListener('beforeunload', handleLeave);
    return () => window.removeEventListener('beforeunload', handleLeave);
  }, [unfinished]);

  const release = () => {
    leavingRef.current = true;
    if (history.state?.questLock) history.back();
  };

  return { release };
};
