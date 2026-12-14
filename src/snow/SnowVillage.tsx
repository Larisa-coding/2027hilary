import { useEffect, useLayoutEffect, useRef, useState, type MouseEvent, type PointerEvent, type TouchEvent as ReactTouchEvent } from 'react';
import { cls } from '../utils/cls';
import { COTTAGES, type CottageId } from './cottages';
import { clearedRatio, eraseStroke, paintSnow, type Point } from './snowPaint';
import styles from './SnowVillage.module.css';

const REVEAL_AT = 0.32;

type SnowVillageProps = {
  revealed: boolean;
  done: Record<CottageId, boolean>;
  visible: boolean;
  onReveal: () => void;
  onOpen: (id: CottageId) => void;
  onMark: () => void;
};

const readFrame = () => ({
  width: window.innerWidth,
  height: window.innerHeight,
});

export const SnowVillage = ({ revealed, done, visible, onReveal, onOpen, onMark }: SnowVillageProps) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const revealedRef = useRef(revealed);
  const drawingRef = useRef(false);
  const lastRef = useRef<Point | null>(null);
  const readyRef = useRef(false);
  const [ratio, setRatio] = useState(revealed ? 1 : 0);
  const [frame] = useState(readFrame);
  const sampleAt = useRef(0);

  useLayoutEffect(() => {
    if (!visible) return undefined;
    document.documentElement.classList.add('village-lock');
    const blockScroll = (event: TouchEvent) => {
      event.preventDefault();
    };
    document.addEventListener('touchmove', blockScroll, { passive: false });
    return () => {
      document.documentElement.classList.remove('village-lock');
      document.removeEventListener('touchmove', blockScroll);
    };
  }, [visible]);

  revealedRef.current = revealed;
  const doneCount = COTTAGES.filter((cottage) => done[cottage.id]).length;

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;
    if (!stage || !canvas) return;

    const fit = () => {
      if (readyRef.current) return;
      const rect = stage.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(rect.width * dpr));
      const height = Math.max(1, Math.round(rect.height * dpr));
      if (rect.width < 2 || rect.height < 2) return;

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (revealedRef.current) {
        ctx.clearRect(0, 0, width, height);
        readyRef.current = true;
        return;
      }
      paintSnow(ctx, width, height);
      readyRef.current = true;
    };

    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(stage);
    return () => observer.disconnect();
  }, []);

  const sample = () => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const next = clearedRatio(ctx, canvas.width, canvas.height);
    setRatio(next);
    if (next >= REVEAL_AT) onReveal();
  };

  const stroke = (from: Point, to: Point) => {
    const canvas = canvasRef.current;
    if (!canvas || revealedRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const radius = Math.max(26, Math.min(rect.width, rect.height) * 0.062);
    eraseStroke(ctx, from, to, canvas.width / rect.width, canvas.height / rect.height, radius);
    const now = performance.now();
    if (now - sampleAt.current > 280) {
      sampleAt.current = now;
      sample();
    }
  };

  const localPoint = (event: PointerEvent<HTMLCanvasElement>): Point => {
    const rect = event.currentTarget.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  const handlePointerDown = (event: PointerEvent<HTMLCanvasElement>) => {
    if (revealed) return;
    if (event.cancelable) event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    drawingRef.current = true;
    const point = localPoint(event);
    lastRef.current = point;
    stroke(point, point);
  };

  const handlePointerMove = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current || revealed) return;
    const point = localPoint(event);
    const last = lastRef.current ?? point;
    stroke(last, point);
    lastRef.current = point;
  };

  const handlePointerUp = (event: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    lastRef.current = null;
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    sample();
  };

  const handleMelt = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
    onReveal();
  };
  const handleMark = () => onMark();

  const handleMarkPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
  };

  const handleMarkTouchMove = (event: ReactTouchEvent<HTMLButtonElement>) => {
    if (event.cancelable) event.preventDefault();
  };

  const hint = revealed
    ? 'Домики проснулись. Нажми на любой.'
    : ratio > 0.08
      ? 'Ещё немного — снег уже сдаётся.'
      : 'Потри снег пальцем или мышкой.';

  const stageWidth = Math.min(frame.width, (frame.height * 720) / 1280);
  const stageHeight = (stageWidth * 1280) / 720;

  return (
    <div className={styles.screen} style={{ width: frame.width, height: frame.height }} data-testid="snow-screen">
      <div className={styles.stage} ref={stageRef} style={{ width: stageWidth, height: stageHeight }}>
        <img className={styles.photo} src="/village.jpg" alt="Пять конфетных домиков на снежных холмах в сумерках" draggable={false} />
        <canvas
          ref={canvasRef}
          className={cls(styles.snow, revealed && styles.snowGone)}
          data-testid="snow-canvas"
          aria-label="Слой снега. Потрите, чтобы открыть деревню."
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        />
        {revealed &&
          COTTAGES.map((cottage) => (
            <button
              key={cottage.id}
              type="button"
              className={cls(styles.spot, done[cottage.id] && styles.spotDone)}
              style={{
                left: `${cottage.left}%`,
                top: `${cottage.top}%`,
                width: `${cottage.width}%`,
                height: `${cottage.height}%`,
              }}
              aria-label={done[cottage.id] ? `${cottage.aria}, уже пройдено` : cottage.aria}
              data-testid={`cottage-${cottage.id}`}
              onClick={() => onOpen(cottage.id)}
            >
              <span className={styles.spotTag}>{done[cottage.id] ? `${cottage.tag} ✓` : cottage.tag}</span>
            </button>
          ))}
        <div className={styles.hud}>
          <p className={styles.hint} role="status">
            {hint}
          </p>
          {!revealed && (
            <div className={styles.bar} aria-hidden="true">
              <span style={{ width: `${Math.min(100, Math.round((ratio / REVEAL_AT) * 100))}%` }} />
            </div>
          )}
          {!revealed && (
            <button type="button" className={styles.melt} onClick={handleMelt} data-testid="melt-snow">
              Растопить снег
            </button>
          )}
        </div>
        {revealed && doneCount === COTTAGES.length && (
          <p className={styles.allDone}>Все пять домиков светятся. Ты обошла всю деревню.</p>
        )}
      </div>
      <button
        type="button"
        className={styles.mark}
        style={{ top: frame.height - 56, left: 16 }}
        draggable={false}
        onClick={handleMark}
        onPointerDown={handleMarkPointerDown}
        onTouchMove={handleMarkTouchMove}
        data-testid="open-mark"
      >
        Миссия Иларии
      </button>
    </div>
  );
};
