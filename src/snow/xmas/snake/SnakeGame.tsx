import { useRef, useState } from 'react';
import { useEffect } from 'react';
import {
  CatmullRomCurve3,
  ConeGeometry,
  Group,
  Mesh,
  MeshStandardMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
} from 'three';
import { CapsuleGeometry } from 'three';
import { playFlip, playHit, playWin } from '../audio';
import { burst, celebrate, type Burst } from '../particles';
import { createXmasStage, PAL } from '../scene';
import { XmasFrame } from '../XmasFrame';
import frameStyles from '../XmasFrame.module.css';

type SnakeGameProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

const GOAL = 8;

export const SnakeGame = ({ alreadyDone, onBack, onWin }: SnakeGameProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stickRef = useRef<HTMLDivElement>(null);
  const nubRef = useRef<HTMLSpanElement>(null);
  const aim = useRef(new Vector3(1, 0, 0));
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const [lost, setLost] = useState(false);
  const wonSent = useRef(false);
  const onWinRef = useRef(onWin);
  onWinRef.current = onWin;

  useEffect(() => {
    if (!running || won || lost) return undefined;
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [lost, running, won]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const stage = createXmasStage(canvas);
    stage.camera.position.set(0, 11.6, 6.2);
    stage.camera.lookAt(0, 0, 0);
    const sparks: Burst[] = [];
    const bodyMat = new MeshStandardMaterial({ color: PAL.emerald, roughness: 0.52 });
    const scarfMat = new MeshStandardMaterial({ color: PAL.red, roughness: 0.45 });
    const eyeWhite = new MeshStandardMaterial({ color: 0xfff6ea, roughness: 0.35 });
    const pupilMat = new MeshStandardMaterial({ color: 0x1a2748, roughness: 0.4 });
    const fruitMat = new MeshStandardMaterial({ color: 0xf08a2c, roughness: 0.55 });
    const leafMat = new MeshStandardMaterial({ color: PAL.emerald, roughness: 0.6 });
    const body = new Mesh(new TubeGeometry(new CatmullRomCurve3([new Vector3(0, 0.28, 0), new Vector3(0.2, 0.28, 0)]), 4, 0.16, 6, false), bodyMat);
    stage.world.add(body);
    const head = new Group();
    const skull = new Mesh(new SphereGeometry(0.22, 16, 12), bodyMat);
    const scarf = new Mesh(new CapsuleGeometry(0.05, 0.22, 2, 6), scarfMat);
    scarf.rotation.z = Math.PI / 3;
    scarf.position.set(-0.08, 0.02, -0.12);
    const eyeL = new Mesh(new SphereGeometry(0.06, 10, 8), eyeWhite);
    const eyeR = new Mesh(new SphereGeometry(0.06, 10, 8), eyeWhite);
    eyeL.position.set(0.08, 0.08, 0.14);
    eyeR.position.set(-0.08, 0.08, 0.14);
    const pupilL = new Mesh(new SphereGeometry(0.03, 8, 6), pupilMat);
    const pupilR = new Mesh(new SphereGeometry(0.03, 8, 6), pupilMat);
    pupilL.position.z = 0.04;
    pupilR.position.z = 0.04;
    eyeL.add(pupilL);
    eyeR.add(pupilR);
    head.add(skull, scarf, eyeL, eyeR);
    stage.world.add(head);

    const fruitGeo = new SphereGeometry(0.18, 14, 10);
    const leafGeo = new ConeGeometry(0.06, 0.14, 6);
    const foods: { mesh: Group; x: number; z: number }[] = [];
    const placeFood = (avoid: Vector3) => {
      const mesh = new Group();
      const orange = new Mesh(fruitGeo, fruitMat);
      const leaf = new Mesh(leafGeo, leafMat);
      leaf.position.y = 0.16;
      mesh.add(orange, leaf);
      let x = 2;
      let z = 1;
      for (let attempt = 0; attempt < 16; attempt += 1) {
        const angle = Math.random() * Math.PI * 2;
        const radius = 1.1 + Math.random() * 2.6;
        x = Math.cos(angle) * radius;
        z = Math.sin(angle) * radius;
        if (Math.hypot(x - avoid.x, z - avoid.z) > 1.4) break;
      }
      mesh.position.set(x, 0.28, z);
      stage.world.add(mesh);
      foods.push({ mesh, x, z });
    };

    const points: Vector3[] = [];
    for (let i = 8; i >= 0; i -= 1) points.push(new Vector3(-i * 0.16, 0.28, 0));
    const headPos = points[points.length - 1]?.clone() ?? new Vector3();
    placeFood(headPos);
    placeFood(headPos);
    let angle = 0;
    let elapsed = 0;
    let eaten = 0;
    let alive = true;
    let blink = 0;
    const heading = new Vector3(1, 0, 0);

    const stop = (victory: boolean) => {
      alive = false;
      if (victory) {
        if (wonSent.current) return;
        wonSent.current = true;
        playWin();
        celebrate(stage.scene, headPos, sparks);
        setWon(true);
        onWinRef.current();
        return;
      }
      playHit();
      setLost(true);
    };

    const pointerStart = { x: 0, y: 0 };
    const onDown = (event: PointerEvent) => {
      pointerStart.x = event.clientX;
      pointerStart.y = event.clientY;
      setRunning(true);
    };
    const onUp = (event: PointerEvent) => {
      const dx = event.clientX - pointerStart.x;
      const dy = event.clientY - pointerStart.y;
      if (Math.hypot(dx, dy) < 28) return;
      aim.current.set(dx, 0, dy).normalize();
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointerup', onUp);

    stage.start((dt) => {
      elapsed += dt;
      blink += dt;
      const shut = blink % 2.8 > 2.62;
      const eyeScale = shut ? 0.15 : 1;
      eyeL.scale.y = eyeScale;
      eyeR.scale.y = eyeScale;
      foods.forEach((food, index) => {
        food.mesh.position.y = 0.28 + Math.sin(elapsed * 2.2 + index) * 0.07;
      });
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        if (!spark?.update(dt)) {
          spark?.dispose();
          sparks.splice(i, 1);
        }
      }
      if (alive) {
        const wish = Math.atan2(aim.current.x, aim.current.z);
        let delta = wish - angle;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        angle += delta * Math.min(1, dt * 5.5);
        heading.set(Math.sin(angle), 0, Math.cos(angle));
        const speed = Math.min(3.6, 1.45 + eaten * 0.16 + elapsed * 0.02);
        headPos.addScaledVector(heading, speed * dt);
        const last = points[points.length - 1];
        if (!last || last.distanceTo(headPos) > 0.1) points.push(headPos.clone());
        const keep = 12 + eaten * 6;
        while (points.length > keep) points.shift();
        if (points.length > 3) {
          const curve = new CatmullRomCurve3(points);
          const nextGeo = new TubeGeometry(curve, Math.max(8, points.length * 2), 0.15, 6, false);
          body.geometry.dispose();
          body.geometry = nextGeo;
        }
        head.position.copy(headPos);
        head.rotation.y = angle;
        if (Math.hypot(headPos.x, headPos.z) > 5.05) stop(false);
        else {
          for (let i = 0; i < points.length - 8; i += 1) {
            const part = points[i];
            if (part && part.distanceTo(headPos) < 0.22) {
              stop(false);
              break;
            }
          }
        }
        if (alive) {
          for (const food of foods) {
            if (Math.hypot(food.x - headPos.x, food.z - headPos.z) > 0.48) continue;
            eaten += 1;
            setScore(eaten);
            setRunning(true);
            playFlip();
            const at = food.mesh.position.clone();
            sparks.push(burst(stage.scene, at, 0xf08a2c, 24, 1.8));
            const angleNext = Math.random() * Math.PI * 2;
            const radius = 1.2 + Math.random() * 2.5;
            food.x = Math.cos(angleNext) * radius;
            food.z = Math.sin(angleNext) * radius;
            food.mesh.position.set(food.x, 0.28, food.z);
            if (eaten >= GOAL) stop(true);
          }
        }
      }
      if (import.meta.env.DEV) {
        window.__xmas = {
          kind: 'snake',
          snake: {
            x: headPos.x,
            z: headPos.z,
            alive,
            foods: foods.map((food) => ({ x: food.x, z: food.z })),
          },
        };
      }
    });

    return () => {
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      if (window.__xmas?.kind === 'snake') delete window.__xmas;
      sparks.forEach((spark) => spark.dispose());
      body.geometry.dispose();
      fruitGeo.dispose();
      leafGeo.dispose();
      skull.geometry.dispose();
      scarf.geometry.dispose();
      eyeL.geometry.dispose();
      pupilL.geometry.dispose();
      bodyMat.dispose();
      scarfMat.dispose();
      eyeWhite.dispose();
      pupilMat.dispose();
      fruitMat.dispose();
      leafMat.dispose();
      stage.dispose();
    };
  }, [round]);

  const handleRestart = () => {
    wonSent.current = false;
    aim.current.set(1, 0, 0);
    setScore(0);
    setSeconds(0);
    setRunning(false);
    setWon(false);
    setLost(false);
    setRound((value) => value + 1);
  };

  const moveStick = (event: React.PointerEvent<HTMLDivElement>) => {
    const stick = stickRef.current;
    const nub = nubRef.current;
    if (!stick || !nub) return;
    const rect = stick.getBoundingClientRect();
    const dx = event.clientX - (rect.left + rect.width / 2);
    const dy = event.clientY - (rect.top + rect.height / 2);
    const length = Math.hypot(dx, dy) || 1;
    const limit = Math.min(34, length);
    nub.style.transform = `translate(${(dx / length) * limit}px, ${(dy / length) * limit}px)`;
    if (length > 10) aim.current.set(dx / length, 0, dy / length);
    setRunning(true);
  };

  const handleStickDown = (event: React.PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    moveStick(event);
  };

  const handleStickUp = () => {
    const nub = nubRef.current;
    if (nub) nub.style.transform = 'translate(0px, 0px)';
  };

  return (
    <XmasFrame
      title="Змейка"
      scoreLabel="Счёт"
      score={score}
      seconds={seconds}
      hint="Веди её по лугу. Край — сугробы."
      cottage="red"
      detail="Восемь мандаринов. Шарф развевается."
      alreadyDone={alreadyDone}
      won={won}
      lost={lost}
      lossText="Сугроб или собственный хвост. Ещё заход?"
      canvasRef={canvasRef}
      onBack={onBack}
      onRestart={handleRestart}
      joystick={
        <div
          ref={stickRef}
          className={frameStyles.stick}
          data-testid="snake-stick"
          onPointerDown={handleStickDown}
          onPointerMove={(event) => {
            if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
            moveStick(event);
          }}
          onPointerUp={handleStickUp}
          aria-label="Джойстик змейки"
          role="slider"
          tabIndex={0}
        >
          <span ref={nubRef} className={frameStyles.nub} />
        </div>
      }
    />
  );
};
