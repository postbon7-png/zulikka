import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import type { HeartBurstEvent } from '../types/game.ts';

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.25);
  shape.bezierCurveTo(0, 0.35, -0.18, 0.35, -0.18, 0.16);
  shape.bezierCurveTo(-0.18, 0.02, 0, -0.1, 0, -0.22);
  shape.bezierCurveTo(0, -0.1, 0.18, 0.02, 0.18, 0.16);
  shape.bezierCurveTo(0.18, 0.35, 0, 0.35, 0, 0.25);
  return new THREE.ExtrudeGeometry(shape, {
    depth: 0.06,
    bevelEnabled: true,
    bevelSegments: 2,
    steps: 1,
    bevelSize: 0.02,
    bevelThickness: 0.02,
  });
}

const SingleBurst: React.FC<{ burst: HeartBurstEvent }> = ({ burst }) => {
  const groupRef = useRef<THREE.Group>(null);
  const geo = useMemo(() => createHeartGeometry(), []);
  const offsets = useMemo(
    () =>
      Array.from({ length: 7 }).map((_, i) => ({
        dx: Math.cos((i / 7) * Math.PI * 2) * 0.55,
        dz: Math.sin((i / 7) * Math.PI * 2) * 0.55,
        speed: 0.9 + (i % 3) * 0.35,
        scale: 0.55 + (i % 2) * 0.25,
      })),
    []
  );

  useFrame(() => {
    if (!groupRef.current) return;
    const age = (Date.now() - burst.createdAt) / 1000;
    const progress = Math.min(age / 3.0, 1);
    groupRef.current.children.forEach((child, idx) => {
      const o = offsets[idx];
      child.position.set(
        o.dx * (0.4 + progress * 1.4),
        progress * 2.4 * o.speed,
        o.dz * (0.4 + progress * 1.4)
      );
      child.rotation.y += 0.04;
      const s = o.scale * (1 - progress * 0.6);
      child.scale.setScalar(Math.max(s, 0.01));
    });
  });

  return (
    <group ref={groupRef} position={[burst.x, burst.y, burst.z]}>
      {offsets.map((_, idx) => (
        <mesh key={idx} geometry={geo}>
          <meshStandardMaterial
            color={idx % 2 === 0 ? '#f43f5e' : '#fb7185'}
            emissive="#e11d48"
            emissiveIntensity={0.6}
            roughness={0.25}
          />
        </mesh>
      ))}
    </group>
  );
};

export const HeartParticles: React.FC<{ bursts: HeartBurstEvent[] }> = ({ bursts }) => {
  return (
    <group>
      {bursts.map((b) => (
        <SingleBurst key={b.id} burst={b} />
      ))}
    </group>
  );
};
