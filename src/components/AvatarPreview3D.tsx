import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { AnimationState, AvatarConfig } from '../types/game.ts';
import { Avatar3D } from '../world/Avatar3D.tsx';

const TurntableStage: React.FC<{ avatar: AvatarConfig; animation: AnimationState }> = ({
  avatar,
  animation,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  useFrame((_s, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * 0.45;
    }
  });

  return (
    <>
      <color attach="background" args={['#0c1220']} />
      <hemisphereLight args={['#bae6fd', '#334155', 0.9]} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} color="#fff7ed" />
      <directionalLight position={[-3, 3, -3]} intensity={0.6} color="#38bdf8" />
      <group ref={groupRef} position={[0, -0.92, 0]}>
        <Avatar3D avatar={avatar} animation={animation} showLabel={false} hideHtml />
        <mesh position={[0, -0.04, 0]} receiveShadow>
          <cylinderGeometry args={[0.82, 0.88, 0.08, 32]} />
          <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.5} />
        </mesh>
      </group>
    </>
  );
};

export const AvatarPreview3D: React.FC<{
  avatar: AvatarConfig;
  animation?: AnimationState;
}> = ({ avatar, animation = 'idle' }) => {
  return (
    <div className="w-full h-full min-h-[240px] rounded-xl overflow-hidden border border-white/10 bg-slate-900">
      <Canvas camera={{ position: [0, 0.35, 2.75], fov: 42 }} dpr={[1, 1.5]}>
        <TurntableStage avatar={avatar} animation={animation} />
      </Canvas>
    </div>
  );
};
