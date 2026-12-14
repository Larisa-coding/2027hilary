import { BufferAttribute, BufferGeometry, Object3D, Points, PointsMaterial, Vector3 } from 'three';

export type Burst = {
  update: (dt: number) => boolean;
  dispose: () => void;
};

export const burst = (parent: Object3D, origin: Vector3, color: number, count = 36, lift = 2.2): Burst => {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3] = origin.x;
    positions[i * 3 + 1] = origin.y;
    positions[i * 3 + 2] = origin.z;
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  const material = new PointsMaterial({
    color,
    size: 0.09,
    transparent: true,
    opacity: 1,
    depthWrite: false,
    sizeAttenuation: true,
  });
  const points = new Points(geometry, material);
  parent.add(points);
  const velocity = Array.from({ length: count }, () => new Vector3(
    (Math.random() - 0.5) * 2.4,
    lift * (0.35 + Math.random()),
    (Math.random() - 0.5) * 2.4,
  ));
  const place = origin.clone();
  let life = 1.15;

  return {
    update: (dt) => {
      life -= dt;
      const attr = geometry.getAttribute('position');
      for (let i = 0; i < count; i += 1) {
        const speed = velocity[i];
        if (!speed) continue;
        speed.y -= dt * 3.2;
        place.set(attr.getX(i), attr.getY(i), attr.getZ(i));
        place.addScaledVector(speed, dt);
        attr.setXYZ(i, place.x, place.y, place.z);
      }
      attr.needsUpdate = true;
      material.opacity = Math.max(0, life);
      return life > 0;
    },
    dispose: () => {
      parent.remove(points);
      geometry.dispose();
      material.dispose();
    },
  };
};

export const celebrate = (parent: Object3D, origin: Vector3, sparks: Burst[]) => {
  sparks.push(burst(parent, origin, 0xe6b14a, 48, 3.1));
  sparks.push(burst(parent, origin, 0xd64545, 36, 2.6));
  sparks.push(burst(parent, origin, 0xfff6ea, 32, 2.2));
};
