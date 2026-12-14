import {
  ACESFilmicToneMapping,
  BufferAttribute,
  BufferGeometry,
  CapsuleGeometry,
  CircleGeometry,
  Color,
  ConeGeometry,
  CylinderGeometry,
  DirectionalLight,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  Mesh,
  MeshStandardMaterial,
  Object3D,
  PCFShadowMap,
  PMREMGenerator,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Raycaster,
  Scene,
  SphereGeometry,
  SRGBColorSpace,
  Vector2,
  WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import gsap from 'gsap';

export const PAL = {
  red: 0xd64545,
  emerald: 0x1f8a4c,
  gold: 0xe6b14a,
  white: 0xfff6ea,
  night: 0x1a2748,
  ice: 0xd7f1ff,
} as const;

const rand = (seed: number) => {
  let state = seed;
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) | 0;
    return (state >>> 0) / 4294967296;
  };
};

export type XmasStage = {
  scene: Scene;
  camera: PerspectiveCamera;
  world: Group;
  renderer: WebGLRenderer;
  bloom: UnrealBloomPass;
  start: (onFrame: (dt: number) => void) => void;
  raycast: (clientX: number, clientY: number, root?: Object3D) => ReturnType<Raycaster['intersectObject']>;
  dispose: () => void;
};

export const createXmasStage = (canvas: HTMLCanvasElement): XmasStage => {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.outputColorSpace = SRGBColorSpace;

  const scene = new Scene();
  scene.background = new Color(PAL.night);
  scene.fog = new Fog(0x24345e, 20, 46);

  const pmrem = new PMREMGenerator(renderer);
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = environment.texture;

  const camera = new PerspectiveCamera(40, 9 / 16, 0.1, 50);
  camera.position.set(0, 9.5, 7.2);
  camera.lookAt(0, 0, 0);

  scene.add(new HemisphereLight(0xfff4e0, 0x1c3a6e, 0.55));
  const sun = new DirectionalLight(0xffe2b0, 1.05);
  sun.position.set(4.5, 11, 5);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.near = 2;
  sun.shadow.camera.far = 26;
  sun.shadow.camera.left = -8;
  sun.shadow.camera.right = 8;
  sun.shadow.camera.top = 8;
  sun.shadow.camera.bottom = -8;
  sun.shadow.bias = -0.0006;
  scene.add(sun);

  const meadow = new Mesh(
    new CircleGeometry(7.6, 48),
    new MeshStandardMaterial({ color: 0xd5deea, roughness: 0.94, metalness: 0 }),
  );
  meadow.rotation.x = -Math.PI / 2;
  meadow.receiveShadow = true;
  scene.add(meadow);

  const rng = rand(2027);
  const driftGeo = new SphereGeometry(0.55, 14, 10);
  const driftMat = new MeshStandardMaterial({ color: 0xfffaf4, roughness: 0.9 });
  const drifts = new InstancedMesh(driftGeo, driftMat, 10);
  drifts.receiveShadow = true;
  const dummy = new Object3D();
  for (let i = 0; i < 10; i += 1) {
    const angle = (i / 10) * Math.PI * 2 + 0.2;
    dummy.position.set(Math.cos(angle) * 5.35, 0.05, Math.sin(angle) * 5.35);
    dummy.scale.set(1.1 + rng() * 0.6, 0.42, 0.9 + rng() * 0.4);
    dummy.updateMatrix();
    drifts.setMatrixAt(i, dummy.matrix);
  }
  scene.add(drifts);

  const foliageGeo = new ConeGeometry(0.55, 1.7, 7);
  foliageGeo.translate(0, 0.95, 0);
  const foliageMat = new MeshStandardMaterial({ color: PAL.emerald, roughness: 0.78 });
  const trees = new InstancedMesh(foliageGeo, foliageMat, 14);
  const trunkGeo = new CylinderGeometry(0.08, 0.1, 0.35, 6);
  trunkGeo.translate(0, 0.15, 0);
  const trunkMat = new MeshStandardMaterial({ color: 0x6b4228, roughness: 0.86 });
  const trunks = new InstancedMesh(trunkGeo, trunkMat, 14);
  for (let i = 0; i < 14; i += 1) {
    const angle = (i / 14) * Math.PI * 2;
    const radius = 6.15 + (i % 3) * 0.18;
    dummy.position.set(Math.cos(angle) * radius, 0, Math.sin(angle) * radius);
    dummy.rotation.set(0, angle, 0);
    dummy.scale.setScalar(0.75 + rng() * 0.45);
    dummy.updateMatrix();
    trees.setMatrixAt(i, dummy.matrix);
    trunks.setMatrixAt(i, dummy.matrix);
  }
  scene.add(trunks);
  scene.add(trees);

  const bulbGeo = new SphereGeometry(0.09, 10, 8);
  const bulbMat = new MeshStandardMaterial({
    color: 0xffe0a8,
    emissive: 0xffb347,
    emissiveIntensity: 0.7,
    roughness: 0.35,
  });
  const bulbs = new InstancedMesh(bulbGeo, bulbMat, 12);
  for (let i = 0; i < 12; i += 1) {
    const angle = (i / 12) * Math.PI * 2 + 0.4;
    dummy.position.set(Math.cos(angle) * 6.15, 1.15 + (i % 3) * 0.18, Math.sin(angle) * 6.15);
    dummy.scale.setScalar(0.8 + (i % 2) * 0.35);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    bulbs.setMatrixAt(i, dummy.matrix);
  }
  scene.add(bulbs);

  const postGeo = new CapsuleGeometry(0.045, 0.7, 2, 6);
  const postMat = new MeshStandardMaterial({ color: 0x6b4228, roughness: 0.8 });
  const posts = new InstancedMesh(postGeo, postMat, 4);
  for (let i = 0; i < 4; i += 1) {
    const angle = (i / 4) * Math.PI * 2 + 0.5;
    dummy.position.set(Math.cos(angle) * 4.6, 0.45, Math.sin(angle) * 4.6);
    dummy.scale.setScalar(1);
    dummy.updateMatrix();
    posts.setMatrixAt(i, dummy.matrix);
  }
  scene.add(posts);

  const starPositions = new Float32Array(70 * 3);
  for (let i = 0; i < 70; i += 1) {
    starPositions[i * 3] = (rng() - 0.5) * 22;
    starPositions[i * 3 + 1] = 6.5 + rng() * 7;
    starPositions[i * 3 + 2] = (rng() - 0.5) * 18;
  }
  const starGeo = new BufferGeometry();
  starGeo.setAttribute('position', new BufferAttribute(starPositions, 3));
  const stars = new Points(
    starGeo,
    new PointsMaterial({ color: 0xfff6ea, size: 0.055, sizeAttenuation: true, depthWrite: false }),
  );
  scene.add(stars);

  const world = new Group();
  scene.add(world);

  const composer = new EffectComposer(renderer);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new Vector2(256, 256), 0.12, 0.35, 0.96);
  composer.addPass(bloom);
  composer.addPass(new OutputPass());

  const raycaster = new Raycaster();
  const pointer = new Vector2();
  let frame = 0;

  const resize = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (width < 2 || height < 2) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    composer.setSize(width, height);
    bloom.resolution.set(Math.max(128, width / 2), Math.max(128, height / 2));
  };

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  resize();

  return {
    scene,
    camera,
    world,
    renderer,
    bloom,
    start: (onFrame) => {
      let last = performance.now();
      const loop = (now: number) => {
        frame = window.requestAnimationFrame(loop);
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        onFrame(dt);
        composer.render();
      };
      frame = window.requestAnimationFrame(loop);
    },
    raycast: (clientX, clientY, root = world) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      return raycaster.intersectObject(root, true);
    },
    dispose: () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      world.traverse((obj) => {
        gsap.killTweensOf(obj.position);
        gsap.killTweensOf(obj.rotation);
        gsap.killTweensOf(obj.scale);
      });
      meadow.geometry.dispose();
      (meadow.material as MeshStandardMaterial).dispose();
      driftGeo.dispose();
      driftMat.dispose();
      foliageGeo.dispose();
      foliageMat.dispose();
      trunkGeo.dispose();
      trunkMat.dispose();
      bulbGeo.dispose();
      bulbMat.dispose();
      postGeo.dispose();
      postMat.dispose();
      starGeo.dispose();
      (stars.material as PointsMaterial).dispose();
      environment.texture.dispose();
      pmrem.dispose();
      composer.dispose();
      renderer.dispose();
    },
  };
};
