import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  BoxGeometry,
  CapsuleGeometry,
  ConeGeometry,
  CylinderGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  Object3D,
  SphereGeometry,
  SRGBColorSpace,
  Texture,
  TextureLoader,
  TorusGeometry,
  TubeGeometry,
  Vector3,
  CatmullRomCurve3,
} from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { playFlip, playHit, playWin } from '../audio';
import { celebrate, type Burst } from '../particles';
import { createXmasStage, PAL } from '../scene';
import { XmasFrame } from '../XmasFrame';

type MemoryGameProps = {
  alreadyDone: boolean;
  onBack: () => void;
  onWin: () => void;
};

const KINDS = ['bauble', 'gift', 'tangerine', 'snowman', 'bell', 'star', 'candy', 'mitten'] as const;
type Kind = (typeof KINDS)[number];

type Card = {
  kind: Kind;
  group: Group;
  face: Object3D;
  up: boolean;
  matched: boolean;
  baseY: number;
  body: MeshStandardMaterial;
};

const shuffle = <T,>(list: T[]): T[] => {
  const next = [...list];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const swap = next[i];
    next[i] = next[j] as T;
    next[j] = swap as T;
  }
  return next;
};

const goldMat = () =>
  new MeshStandardMaterial({ color: PAL.gold, roughness: 0.32, metalness: 0.62 });

const clay = (color: number, extra?: { metalness?: number; clearcoat?: number; roughness?: number }) =>
  new MeshPhysicalMaterial({
    color,
    roughness: extra?.roughness ?? 0.48,
    metalness: extra?.metalness ?? 0.08,
    clearcoat: extra?.clearcoat ?? 0.35,
  });

const loadFaces = async (): Promise<Map<Kind, Texture> | null> => {
  const loader = new TextureLoader();
  const found = new Map<Kind, Texture>();
  await Promise.all(
    KINDS.map(async (kind) => {
      for (const ext of ['webp', 'png', 'jpg']) {
        const url = `/assets/memory/${kind}.${ext}`;
        const response = await fetch(url);
        if (!response.ok) continue;
        const blob = await response.blob();
        if (!blob.type.startsWith('image/')) continue;
        const texture = await loader.loadAsync(URL.createObjectURL(blob));
        texture.colorSpace = SRGBColorSpace;
        found.set(kind, texture);
        return;
      }
    }),
  );
  return found.size > 0 ? found : null;
};

const buildFace = (kind: Kind, texture: Texture | undefined, bin: { geo: { dispose: () => void }[]; mat: { dispose: () => void }[] }): Group => {
  const root = new Group();
  const add = (mesh: Mesh) => {
    root.add(mesh);
    if (!bin.geo.includes(mesh.geometry)) bin.geo.push(mesh.geometry);
    const material = mesh.material;
    if (!Array.isArray(material) && !bin.mat.includes(material)) bin.mat.push(material);
  };
  if (texture) {
    const card = new Mesh(
      new BoxGeometry(0.62, 0.78, 0.02),
      new MeshStandardMaterial({ map: texture, roughness: 0.55, metalness: 0.04 }),
    );
    add(card);
    return root;
  }
  if (kind === 'bauble') {
    add(new Mesh(new SphereGeometry(0.22, 20, 14), clay(PAL.red, { clearcoat: 0.9, roughness: 0.22, metalness: 0.25 })));
    const cap = new Mesh(new CylinderGeometry(0.07, 0.09, 0.08, 10), goldMat());
    cap.position.y = 0.24;
    add(cap);
    const hook = new Mesh(new TorusGeometry(0.045, 0.015, 6, 10), goldMat());
    hook.position.y = 0.31;
    add(hook);
  } else if (kind === 'gift') {
    add(new Mesh(new RoundedBoxGeometry(0.42, 0.32, 0.42, 2, 0.06), clay(PAL.emerald)));
    const ribbonV = new Mesh(new BoxGeometry(0.08, 0.34, 0.44), goldMat());
    const ribbonH = new Mesh(new BoxGeometry(0.44, 0.34, 0.08), goldMat());
    add(ribbonV);
    add(ribbonH);
    const bow = new Mesh(new TorusGeometry(0.07, 0.02, 6, 10), goldMat());
    bow.position.y = 0.2;
    bow.rotation.x = Math.PI / 2;
    add(bow);
  } else if (kind === 'tangerine') {
    add(new Mesh(new SphereGeometry(0.22, 18, 12), clay(0xf08a2c, { roughness: 0.62, clearcoat: 0.15 })));
    const leaf = new Mesh(new SphereGeometry(0.08, 10, 8), clay(PAL.emerald, { roughness: 0.6 }));
    leaf.scale.set(1, 0.35, 0.6);
    leaf.position.set(0.06, 0.22, 0);
    add(leaf);
  } else if (kind === 'snowman') {
    const body = new Mesh(new SphereGeometry(0.16, 16, 12), clay(0xfffaf4, { roughness: 0.7, clearcoat: 0.1 }));
    const head = new Mesh(new SphereGeometry(0.11, 14, 10), clay(0xfffaf4, { roughness: 0.7, clearcoat: 0.1 }));
    head.position.y = 0.24;
    add(body);
    add(head);
    const eye = new Mesh(new SphereGeometry(0.02, 8, 6), clay(0x1a2748, { roughness: 0.4 }));
    const eye2 = eye.clone();
    eye.position.set(-0.04, 0.26, 0.09);
    eye2.position.set(0.04, 0.26, 0.09);
    add(eye);
    add(eye2);
    const nose = new Mesh(new ConeGeometry(0.03, 0.1, 6), clay(0xf08a2c));
    nose.position.set(0, 0.22, 0.12);
    nose.rotation.x = Math.PI / 2;
    add(nose);
  } else if (kind === 'bell') {
    const bell = new Mesh(new SphereGeometry(0.2, 18, 12), clay(PAL.gold, { metalness: 0.7, roughness: 0.28, clearcoat: 0.6 }));
    bell.scale.y = 0.85;
    add(bell);
    const rim = new Mesh(new TorusGeometry(0.16, 0.025, 6, 14), goldMat());
    rim.position.y = -0.1;
    rim.rotation.x = Math.PI / 2;
    add(rim);
    const clapper = new Mesh(new SphereGeometry(0.04, 8, 6), goldMat());
    clapper.position.y = -0.12;
    add(clapper);
  } else if (kind === 'star') {
    const mat = goldMat();
    for (let i = 0; i < 5; i += 1) {
      const arm = new Mesh(new CapsuleGeometry(0.045, 0.22, 2, 6), mat);
      arm.rotation.z = (i / 5) * Math.PI * 2;
      add(arm);
    }
  } else if (kind === 'candy') {
    const curve = new CatmullRomCurve3([
      new Vector3(-0.05, 0.28, 0),
      new Vector3(0.12, 0.18, 0),
      new Vector3(0.02, 0.02, 0),
      new Vector3(0.1, -0.16, 0),
    ]);
    add(new Mesh(new TubeGeometry(curve, 16, 0.055, 6, false), clay(PAL.red, { roughness: 0.4 })));
    add(new Mesh(new TubeGeometry(curve, 8, 0.025, 5, false), clay(0xfff6ea, { roughness: 0.45 })));
  } else {
    add(new Mesh(new RoundedBoxGeometry(0.28, 0.36, 0.12, 2, 0.08), clay(PAL.red)));
    const thumb = new Mesh(new SphereGeometry(0.09, 10, 8), clay(PAL.red));
    thumb.position.set(-0.16, 0.02, 0);
    add(thumb);
    const cuff = new Mesh(new RoundedBoxGeometry(0.3, 0.1, 0.14, 2, 0.03), goldMat());
    cuff.position.y = -0.18;
    add(cuff);
  }
  root.scale.setScalar(1.15);
  return root;
};

export const MemoryGame = ({ alreadyDone, onBack, onWin }: MemoryGameProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [round, setRound] = useState(0);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [won, setWon] = useState(false);
  const wonSent = useRef(false);
  const onWinRef = useRef(onWin);
  onWinRef.current = onWin;

  useEffect(() => {
    if (!running || won) return undefined;
    const id = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(id);
  }, [running, won]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let dead = false;
    const stage = createXmasStage(canvas);
    stage.camera.position.set(0, 6.6, 8.4);
    stage.camera.lookAt(0, 0.35, 0);
    const sparks: Burst[] = [];
    const bin: { geo: { dispose: () => void }[]; mat: { dispose: () => void }[] } = { geo: [], mat: [] };
    const cards: Card[] = [];
    let open: Card[] = [];
    let lock = false;
    const scratch = new Vector3();

    const finish = () => {
      if (wonSent.current) return;
      wonSent.current = true;
      playWin();
      celebrate(stage.scene, new Vector3(0, 1.4, 0), sparks);
      setWon(true);
      onWinRef.current();
    };

    const hop = (card: Card) => {
      gsap.to(card.group.position, {
        y: card.baseY + 0.32,
        duration: 0.28,
        ease: 'back.out(1.7)',
        yoyo: true,
        repeat: 1,
      });
      gsap.to(card.body, { emissiveIntensity: 0.7, duration: 0.3 });
      card.body.emissive.set(PAL.gold);
    };

    const tap = (card: Card) => {
      if (lock || card.up || card.matched || wonSent.current) return;
      card.up = true;
      setRunning(true);
      playFlip();
      const second = open.length === 1;
      open.push(card);
      if (second) {
        lock = true;
        setMoves((value) => value + 1);
      }
      gsap.to(card.group.rotation, {
        y: Math.PI,
        duration: 0.4,
        ease: 'power2.inOut',
        onComplete: () => {
          if (!second) return;
          const [first, next] = open;
          if (!first || !next) return;
          if (first.kind === next.kind) {
            first.matched = true;
            next.matched = true;
            hop(first);
            hop(next);
            open = [];
            lock = false;
            if (cards.every((item) => item.matched)) finish();
            return;
          }
          playHit();
          window.setTimeout(() => {
            if (dead) return;
            gsap.to(first.group.rotation, { y: 0, duration: 0.4, ease: 'power2.inOut' });
            gsap.to(next.group.rotation, {
              y: 0,
              duration: 0.4,
              ease: 'power2.inOut',
              onComplete: () => {
                first.up = false;
                next.up = false;
                open = [];
                lock = false;
              },
            });
          }, 420);
        },
      });
    };

    const mount = (textures: Map<Kind, Texture> | null) => {
      const deck = shuffle([...KINDS, ...KINDS]);
      const trim = new MeshStandardMaterial({ color: PAL.gold, roughness: 0.34, metalness: 0.55 });
      bin.mat.push(trim);
      const trimGeo = new RoundedBoxGeometry(0.98, 1.18, 0.07, 2, 0.08);
      const bodyGeo = new RoundedBoxGeometry(0.86, 1.05, 0.1, 2, 0.07);
      const flakeGeo = new CapsuleGeometry(0.03, 0.34, 2, 6);
      bin.geo.push(trimGeo, bodyGeo, flakeGeo);
      deck.forEach((kind, index) => {
        const col = index % 4;
        const row = Math.floor(index / 4);
        const group = new Group();
        group.position.set((col - 1.5) * 1.12, 0.62, (row - 1.5) * 1.38);
        const shell = new Mesh(trimGeo, trim);
        const bodyMat = new MeshStandardMaterial({ color: PAL.red, roughness: 0.52, metalness: 0.04 });
        bin.mat.push(bodyMat);
        const body = new Mesh(bodyGeo, bodyMat);
        const flakeMat = new MeshStandardMaterial({ color: 0xfff6ea, roughness: 0.45 });
        bin.mat.push(flakeMat);
        const flake = new Group();
        for (let arm = 0; arm < 3; arm += 1) {
          const stick = new Mesh(flakeGeo, flakeMat);
          stick.rotation.z = (arm / 3) * Math.PI;
          flake.add(stick);
        }
        flake.position.z = 0.07;
        const face = buildFace(kind, textures?.get(kind), bin);
        face.position.z = -0.12;
        face.rotation.y = Math.PI;
        face.scale.setScalar(0.72);
        face.visible = false;
        group.add(shell, body, flake, face);
        group.userData.card = true;
        const card: Card = { kind, group, face, up: false, matched: false, baseY: group.position.y, body: bodyMat };
        group.traverse((obj) => {
          obj.userData.cardRef = card;
        });
        stage.world.add(group);
        cards.push(card);
      });
    };

    const onPointer = (event: PointerEvent) => {
      const hits = stage.raycast(event.clientX, event.clientY);
      for (const hit of hits) {
        let node: Object3D | null = hit.object;
        while (node) {
          const card = node.userData.cardRef as Card | undefined;
          if (card) {
            tap(card);
            return;
          }
          node = node.parent;
        }
      }
    };
    canvas.addEventListener('pointerdown', onPointer);

    void loadFaces().then((textures) => {
      if (dead) {
        textures?.forEach((texture) => texture.dispose());
        return;
      }
      mount(textures);
    });

    stage.start((dt) => {
      for (let i = sparks.length - 1; i >= 0; i -= 1) {
        const spark = sparks[i];
        if (!spark?.update(dt)) {
          spark?.dispose();
          sparks.splice(i, 1);
        }
      }
      cards.forEach((card) => {
        card.face.visible = card.up || card.matched;
      });
      if (!import.meta.env.DEV) return;
      window.__xmas = {
        kind: 'memory',
        cards: cards.map((card) => {
          card.group.getWorldPosition(scratch);
          scratch.project(stage.camera);
          return { kind: card.kind, nx: (scratch.x + 1) / 2, ny: (1 - scratch.y) / 2, up: card.up, matched: card.matched };
        }),
      };
    });

    return () => {
      dead = true;
      canvas.removeEventListener('pointerdown', onPointer);
      if (window.__xmas?.kind === 'memory') delete window.__xmas;
      bin.geo.forEach((geo) => geo.dispose());
      bin.mat.forEach((mat) => mat.dispose());
      sparks.forEach((spark) => spark.dispose());
      stage.dispose();
    };
  }, [round]);

  const handleRestart = () => {
    wonSent.current = false;
    setMoves(0);
    setSeconds(0);
    setRunning(false);
    setWon(false);
    setRound((value) => value + 1);
  };

  return (
    <XmasFrame
      title="Пары"
      scoreLabel="Ходы"
      score={moves}
      seconds={seconds}
      hint="Переворачивай толстые карточки. Восемь пар."
      cottage="green"
      detail="Все восемь пар нашлись. Карточки светятся."
      alreadyDone={alreadyDone}
      won={won}
      lost={false}
      lossText=""
      canvasRef={canvasRef}
      onBack={onBack}
      onRestart={handleRestart}
    />
  );
};
