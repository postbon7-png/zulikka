import React, { useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { CityId } from '../types/game.ts';
import { WORLD_GEMS, WORLD_PHOTO_ZONES, type WorldGem, type WorldPhotoZone } from './challenges.ts';

const CollectibleGemMesh: React.FC<{ gem: WorldGem }> = ({ gem }) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (groupRef.current) {
      groupRef.current.position.y = gem.y + Math.sin(t * 2.4 + gem.x) * 0.16;
      groupRef.current.rotation.y = t * 1.4;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 1.1;
    }
  });

  return (
    <group ref={groupRef} position={[gem.x, gem.y, gem.z]}>
      <mesh castShadow>
        <octahedronGeometry args={[0.42, 0]} />
        <meshStandardMaterial
          color="#fb7185"
          emissive="#e11d48"
          emissiveIntensity={0.85}
          roughness={0.18}
          metalness={0.35}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.62, 0.04, 8, 24]} />
        <meshStandardMaterial
          color="#fbbf24"
          emissive="#f59e0b"
          emissiveIntensity={0.65}
          roughness={0.25}
          metalness={0.7}
        />
      </mesh>
    </group>
  );
};

const LandmarkZoneBeacon: React.FC<{
  zone: WorldPhotoZone;
  completed: boolean;
  hideHtml: boolean;
}> = ({ zone, completed, hideHtml }) => {
  const ringRef = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!ringRef.current) return;
    const t = clock.getElapsedTime();
    ringRef.current.rotation.z = t * 0.35;
  });

  return (
    <group position={[zone.x, 0.07, zone.z]}>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[zone.radius - 0.35, zone.radius, 36]} />
        <meshBasicMaterial
          color={completed ? '#10b981' : '#14b8a6'}
          transparent
          opacity={completed ? 0.45 : 0.72}
          side={THREE.DoubleSide}
        />
      </mesh>
      {!hideHtml && !completed && (
        <Html position={[0, 1.5, 0]} center distanceFactor={15} zIndexRange={[5, 0]}>
          <div className="px-2.5 py-1 rounded-lg bg-slate-950/85 border border-teal-400/40 text-[11px] font-medium text-teal-200 whitespace-nowrap pointer-events-none shadow-md">
            Shart nuqtasi · {zone.title}
          </div>
        </Html>
      )}
    </group>
  );
};

export const WorldChallenges: React.FC<{
  currentCityId: CityId;
  collectedGemIds: string[];
  completedChallengeIds: string[];
  hideHtml: boolean;
}> = ({ currentCityId, collectedGemIds, completedChallengeIds, hideHtml }) => {
  const cityGems = WORLD_GEMS.filter(
    (g) => g.cityId === currentCityId && !collectedGemIds.includes(g.id)
  );
  const cityZones = WORLD_PHOTO_ZONES.filter((z) => z.cityId === currentCityId);

  return (
    <group>
      {cityGems.map((gem) => (
        <CollectibleGemMesh key={gem.id} gem={gem} />
      ))}
      {cityZones.map((zone) => (
        <LandmarkZoneBeacon
          key={zone.id}
          zone={zone}
          completed={completedChallengeIds.includes(zone.challengeId)}
          hideHtml={hideHtml}
        />
      ))}
    </group>
  );
};
