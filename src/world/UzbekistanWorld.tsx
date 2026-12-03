import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame, useThree } from '@react-three/fiber';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { getWorldTextures } from './textures.ts';
import { UZBEKISTAN_CITIES } from './cities.ts';

function SceneEnvironment() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const env = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = env;
    return () => {
      scene.environment = null;
      env.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

// Reusable architectural sub-components
function MadrasahBuilding({
  position,
  rotationY = 0,
  width = 28,
  height = 14,
  depth = 10,
}: {
  position: [number, number, number];
  rotationY?: number;
  width?: number;
  height?: number;
  depth?: number;
}) {
  const textures = useMemo(() => getWorldTextures(), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Main sandstone facade */}
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.82} />
      </mesh>
      {/* Monumental central Pishtaq portal */}
      <mesh position={[0, height * 0.68, depth * 0.5 + 0.6]} castShadow receiveShadow>
        <boxGeometry args={[width * 0.44, height * 1.32, 2.2]} />
        <meshStandardMaterial map={textures.majolica} roughness={0.42} metalness={0.12} />
      </mesh>
      {/* Portal recessed dark iwan arch */}
      <mesh position={[0, height * 0.48, depth * 0.5 + 1.15]}>
        <boxGeometry args={[width * 0.24, height * 0.85, 1.4]} />
        <meshStandardMaterial color="#162238" roughness={0.7} />
      </mesh>
      <mesh position={[0, height * 0.9, depth * 0.5 + 1.15]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[width * 0.12, width * 0.12, 1.4, 20, 1, false, 0, Math.PI]} />
        <meshStandardMaterial color="#162238" roughness={0.7} />
      </mesh>
      {/* Gold trim band */}
      <mesh position={[0, height + 0.35, 0]}>
        <boxGeometry args={[width + 0.4, 0.7, depth + 0.4]} />
        <meshStandardMaterial color="#d4af37" roughness={0.35} metalness={0.65} />
      </mesh>
      {/* Twin Turquoise Fluted Domes */}
      {[-width * 0.28, width * 0.28].map((dx, idx) => (
        <group key={idx} position={[dx, height, 0]}>
          <mesh position={[0, 1.8, 0]} castShadow>
            <cylinderGeometry args={[2.5, 2.7, 3.6, 20]} />
            <meshStandardMaterial map={textures.majolica} roughness={0.5} />
          </mesh>
          <mesh position={[0, 4.4, 0]} castShadow>
            <sphereGeometry args={[2.8, 24, 18]} />
            <meshStandardMaterial
              map={textures.turquoiseTile}
              roughness={0.28}
              metalness={0.18}
            />
          </mesh>
          <mesh position={[0, 7.6, 0]}>
            <cylinderGeometry args={[0.06, 0.16, 1.8, 10]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      ))}
      {/* Corner Minarets */}
      {[-width * 0.5 + 1.2, width * 0.5 - 1.2].map((mx, idx) => (
        <group key={idx} position={[mx, 0, depth * 0.5 + 0.3]}>
          <mesh position={[0, height * 0.85, 0]} castShadow>
            <cylinderGeometry args={[1.1, 1.5, height * 1.7, 16]} />
            <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.78} />
          </mesh>
          <mesh position={[0, height * 1.72, 0]}>
            <cylinderGeometry args={[1.35, 1.15, 1.4, 16]} />
            <meshStandardMaterial map={textures.turquoiseTile} roughness={0.3} />
          </mesh>
          <mesh position={[0, height * 1.82, 0]}>
            <sphereGeometry args={[0.95, 16, 12]} />
            <meshStandardMaterial color="#fbbf24" roughness={0.25} metalness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function RomanticBench({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Wooden seat slats */}
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.2, 0.12, 0.72]} />
        <meshStandardMaterial color="#6b3e26" roughness={0.68} />
      </mesh>
      {/* Backrest */}
      <mesh position={[0, 0.82, -0.3]} rotation={[-0.15, 0, 0]} castShadow>
        <boxGeometry args={[2.2, 0.52, 0.1]} />
        <meshStandardMaterial color="#6b3e26" roughness={0.68} />
      </mesh>
      {/* Wrought iron legs & armrests */}
      {[-0.95, 0.95].map((lx, i) => (
        <group key={i} position={[lx, 0, 0]}>
          <mesh position={[0, 0.24, 0.25]} castShadow>
            <boxGeometry args={[0.1, 0.48, 0.12]} />
            <meshStandardMaterial color="#1f2937" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.36, -0.25]} castShadow>
            <boxGeometry args={[0.1, 0.72, 0.12]} />
            <meshStandardMaterial color="#1f2937" roughness={0.35} metalness={0.75} />
          </mesh>
          <mesh position={[0, 0.64, 0.02]}>
            <boxGeometry args={[0.12, 0.08, 0.66]} />
            <meshStandardMaterial color="#1f2937" roughness={0.35} metalness={0.75} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function UzbekTapchan({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  const textures = useMemo(() => getWorldTextures(), []);
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {/* Carved wooden platform */}
      <mesh position={[0, 0.32, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.2, 0.2, 2.4]} />
        <meshStandardMaterial color="#78350f" roughness={0.7} />
      </mesh>
      {/* Four corner legs */}
      {[
        [-1.4, -1.0],
        [1.4, -1.0],
        [-1.4, 1.0],
        [1.4, 1.0],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.15, lz]} castShadow>
          <boxGeometry args={[0.16, 0.3, 0.16]} />
          <meshStandardMaterial color="#451a03" roughness={0.75} />
        </mesh>
      ))}
      {/* Patterned Atlas Mattress */}
      <mesh position={[0, 0.47, 0]} receiveShadow>
        <boxGeometry args={[2.9, 0.14, 2.1]} />
        <meshStandardMaterial map={textures.ikatPattern} roughness={0.88} />
      </mesh>
      {/* Decorative bolsters */}
      <mesh position={[0, 0.62, -0.82]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.16, 0.16, 2.4, 12]} />
        <meshStandardMaterial color="#b91c1c" roughness={0.85} />
      </mesh>
      {/* Low tea table */}
      <mesh position={[0, 0.66, 0.15]} castShadow>
        <boxGeometry args={[0.9, 0.22, 0.65]} />
        <meshStandardMaterial color="#7c2d12" roughness={0.65} />
      </mesh>
      {/* Ceramic teapot */}
      <mesh position={[0, 0.85, 0.15]}>
        <sphereGeometry args={[0.12, 12, 12]} />
        <meshStandardMaterial color="#0284c7" roughness={0.25} metalness={0.15} />
      </mesh>
    </group>
  );
}

function AnimatedFountain({ position }: { position: [number, number, number] }) {
  const jetRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!jetRef.current) return;
    const t = clock.getElapsedTime();
    jetRef.current.children.forEach((child, idx) => {
      const phase = t * 2.5 + idx * 0.6;
      const scaleY = 0.8 + Math.sin(phase) * 0.28;
      child.scale.set(1, scaleY, 1);
    });
  });

  return (
    <group position={position}>
      {/* Outer stone basin rim */}
      <mesh position={[0, 0.35, 0]} receiveShadow castShadow>
        <cylinderGeometry args={[6.4, 6.8, 0.7, 32]} />
        <meshStandardMaterial color="#d6cfc2" roughness={0.65} />
      </mesh>
      {/* Glowing turquoise water disc */}
      <mesh position={[0, 0.64, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[5.9, 32]} />
        <meshPhysicalMaterial
          color="#0ea5e9"
          roughness={0.08}
          metalness={0.1}
          clearcoat={1}
          opacity={0.88}
          transparent
        />
      </mesh>
      {/* Center fountain tier */}
      <mesh position={[0, 1.35, 0]} castShadow>
        <cylinderGeometry args={[0.6, 1.2, 2.0, 16]} />
        <meshStandardMaterial color="#e7e0d3" roughness={0.55} />
      </mesh>
      <mesh position={[0, 2.35, 0]} castShadow>
        <cylinderGeometry args={[2.1, 0.7, 0.45, 20]} />
        <meshStandardMaterial color="#e7e0d3" roughness={0.55} />
      </mesh>
      {/* Animated water jets */}
      <group ref={jetRef}>
        {Array.from({ length: 8 }).map((_, i) => {
          const angle = (i / 8) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 3.1, 1.5, Math.sin(angle) * 3.1]}
            >
              <cylinderGeometry args={[0.06, 0.14, 1.8, 8]} />
              <meshStandardMaterial
                color="#bae6fd"
                emissive="#38bdf8"
                emissiveIntensity={0.35}
                transparent
                opacity={0.72}
              />
            </mesh>
          );
        })}
        <mesh position={[0, 3.4, 0]}>
          <cylinderGeometry args={[0.09, 0.22, 2.2, 10]} />
          <meshStandardMaterial
            color="#e0f2fe"
            emissive="#38bdf8"
            emissiveIntensity={0.45}
            transparent
            opacity={0.78}
          />
        </mesh>
      </group>
    </group>
  );
}

// Instanced trees, flowers, and warm Silk Road lanterns across the whole Uzbekistan open world
function InstancedFoliageAndLamps() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const canopyRef = useRef<THREE.InstancedMesh>(null);
  const flowerRef = useRef<THREE.InstancedMesh>(null);
  const lampPostRef = useRef<THREE.InstancedMesh>(null);
  const lampGlobeRef = useRef<THREE.InstancedMesh>(null);

  const treePositions = useMemo(() => {
    const pts: { x: number; z: number; scale: number; tint: string }[] = [];
    // Tashkent boulevard trees
    for (let i = -3; i <= 3; i++) {
      if (i === 0) continue;
      pts.push({ x: -14, z: i * 11, scale: 1.05, tint: '#2e6f40' });
      pts.push({ x: 14, z: i * 11, scale: 1.05, tint: '#387d47' });
    }
    // Samarkand cypresses
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2;
      pts.push({
        x: -110 + Math.cos(a) * 28,
        z: -90 + Math.sin(a) * 28,
        scale: 1.15,
        tint: '#1f5432',
      });
    }
    // Bukhara mulberry trees
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      pts.push({
        x: -120 + Math.cos(a) * 20,
        z: 84 + Math.sin(a) * 18,
        scale: 0.95,
        tint: '#3d7a47',
      });
    }
    // Khiva & Shahrisabz grove
    for (let i = 0; i < 10; i++) {
      pts.push({ x: 94 + (i % 5) * 11, z: 60 + Math.floor(i / 5) * 52, scale: 0.9, tint: '#4b7f44' });
      pts.push({ x: 95 + (i % 5) * 10, z: -106 + Math.floor(i / 5) * 44, scale: 1.0, tint: '#2d6a4f' });
    }
    // Fergana lush green park (many trees)
    for (let i = 0; i < 28; i++) {
      const angle = (i / 28) * Math.PI * 2;
      const rad = 18 + (i % 3) * 11;
      pts.push({
        x: Math.cos(angle) * rad,
        z: 132 + Math.sin(angle) * rad,
        scale: 1.05 + (i % 3) * 0.22,
        tint: i % 2 === 0 ? '#228b4c' : '#3ca35c',
      });
    }
    // Silk Road avenue trees
    for (let s = 30; s <= 95; s += 18) {
      pts.push({ x: -s * 0.85, z: -s * 0.68 + 6, scale: 0.95, tint: '#336b3e' });
      pts.push({ x: s * 0.85, z: -s * 0.68 + 6, scale: 0.95, tint: '#336b3e' });
      pts.push({ x: -9, z: 36 + s * 0.75, scale: 1.0, tint: '#2e7d4a' });
      pts.push({ x: 9, z: 36 + s * 0.75, scale: 1.0, tint: '#2e7d4a' });
    }
    return pts;
  }, []);

  const flowerPositions = useMemo(() => {
    const pts: { x: number; z: number; color: string }[] = [];
    const palette = ['#f43f5e', '#fb7185', '#f59e0b', '#ec4899', '#fef08a'];
    // Tashkent flowerbeds, Shahrisabz rose gardens, Fergana flower meadows
    const centers = [
      [0, 0, 12],
      [115, -72, 14],
      [0, 134, 24],
      [-110, -78, 12],
    ];
    centers.forEach(([cx, cz, rad], cIdx) => {
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2 + cIdx;
        const r = rad * (0.55 + ((i * 17) % 10) * 0.05);
        pts.push({
          x: cx + Math.cos(a) * r,
          z: cz + Math.sin(a) * r,
          color: palette[(i + cIdx) % palette.length],
        });
      }
    });
    return pts;
  }, []);

  const lampPositions = useMemo(() => {
    const pts: [number, number][] = [];
    UZBEKISTAN_CITIES.forEach((city) => {
      const [cx, , cz] = city.spawn;
      pts.push([cx - 9, cz - 8]);
      pts.push([cx + 9, cz - 8]);
      pts.push([cx - 9, cz + 4]);
      pts.push([cx + 9, cz + 4]);
    });
    return pts;
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();
    const color = new THREE.Color();

    if (trunkRef.current && canopyRef.current) {
      treePositions.forEach((t, i) => {
        dummy.position.set(t.x, 1.5 * t.scale, t.z);
        dummy.rotation.set(0, i * 0.7, 0);
        dummy.scale.set(t.scale, t.scale, t.scale);
        dummy.updateMatrix();
        trunkRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(t.x, 4.1 * t.scale, t.z);
        dummy.scale.set(t.scale, t.scale * 1.18, t.scale);
        dummy.updateMatrix();
        canopyRef.current!.setMatrixAt(i, dummy.matrix);
        canopyRef.current!.setColorAt(i, color.set(t.tint));
      });
      trunkRef.current.instanceMatrix.needsUpdate = true;
      canopyRef.current.instanceMatrix.needsUpdate = true;
      if (canopyRef.current.instanceColor) canopyRef.current.instanceColor.needsUpdate = true;
      trunkRef.current.computeBoundingSphere();
      canopyRef.current.computeBoundingSphere();
    }

    if (flowerRef.current) {
      flowerPositions.forEach((f, i) => {
        dummy.position.set(f.x, 0.24, f.z);
        dummy.rotation.set(0, i * 0.4, 0);
        dummy.scale.setScalar(0.85 + (i % 4) * 0.12);
        dummy.updateMatrix();
        flowerRef.current!.setMatrixAt(i, dummy.matrix);
        flowerRef.current!.setColorAt(i, color.set(f.color));
      });
      flowerRef.current.instanceMatrix.needsUpdate = true;
      if (flowerRef.current.instanceColor) flowerRef.current.instanceColor.needsUpdate = true;
      flowerRef.current.computeBoundingSphere();
    }

    if (lampPostRef.current && lampGlobeRef.current) {
      lampPositions.forEach(([lx, lz], i) => {
        dummy.position.set(lx, 2.0, lz);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        lampPostRef.current!.setMatrixAt(i, dummy.matrix);

        dummy.position.set(lx, 4.15, lz);
        dummy.updateMatrix();
        lampGlobeRef.current!.setMatrixAt(i, dummy.matrix);
      });
      lampPostRef.current.instanceMatrix.needsUpdate = true;
      lampGlobeRef.current.instanceMatrix.needsUpdate = true;
      lampPostRef.current.computeBoundingSphere();
      lampGlobeRef.current.computeBoundingSphere();
    }
  }, [treePositions, flowerPositions, lampPositions]);

  return (
    <group>
      <instancedMesh
        ref={trunkRef}
        args={[undefined, undefined, treePositions.length]}
        castShadow
        receiveShadow
      >
        <cylinderGeometry args={[0.24, 0.36, 3.0, 8]} />
        <meshStandardMaterial color="#5c3d28" roughness={0.9} />
      </instancedMesh>
      <instancedMesh
        ref={canopyRef}
        args={[undefined, undefined, treePositions.length]}
        castShadow
        receiveShadow
      >
        <dodecahedronGeometry args={[1.85, 1]} />
        <meshStandardMaterial roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={flowerRef} args={[undefined, undefined, flowerPositions.length]}>
        <dodecahedronGeometry args={[0.32, 0]} />
        <meshStandardMaterial roughness={0.65} />
      </instancedMesh>
      <instancedMesh ref={lampPostRef} args={[undefined, undefined, lampPositions.length]} castShadow>
        <cylinderGeometry args={[0.08, 0.14, 4.0, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.35} metalness={0.8} />
      </instancedMesh>
      <instancedMesh ref={lampGlobeRef} args={[undefined, undefined, lampPositions.length]}>
        <sphereGeometry args={[0.28, 10, 10]} />
        <meshStandardMaterial
          color="#fef3c7"
          emissive="#fbbf24"
          emissiveIntensity={1.6}
          roughness={0.2}
        />
      </instancedMesh>
    </group>
  );
}

export const UzbekistanWorld: React.FC = () => {
  const textures = useMemo(() => getWorldTextures(), []);

  return (
    <group>
      <SceneEnvironment />

      {/* Warm Golden Hour Sky & Horizon Fog */}
      <color attach="background" args={['#b8d8ee']} />
      <fog attach="fog" args={['#cfe4f2', 85, 290]} />

      {/* Three-point outdoor Uzbekistan daylight rig */}
      <hemisphereLight args={['#bae6fd', '#c29b6f', 0.72]} />
      <directionalLight
        position={[75, 110, 55]}
        intensity={1.75}
        color="#fff2d6"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={340}
        shadow-camera-left={-160}
        shadow-camera-right={160}
        shadow-camera-top={160}
        shadow-camera-bottom={-160}
        shadow-bias={-0.0005}
        shadow-normalBias={0.02}
      />
      <directionalLight position={[-65, 45, -70]} intensity={0.45} color="#a5f3fc" />

      {/* Vast Uzbekistan terrain base */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[560, 560]} />
        <meshStandardMaterial color="#cdb58f" roughness={0.94} />
      </mesh>

      {/* Distant Zarafshan & Tian Shan mountain perimeter */}
      <group>
        {Array.from({ length: 24 }).map((_, i) => {
          const a = (i / 24) * Math.PI * 2;
          const r = 248 + (i % 3) * 14;
          const h = 28 + (i % 5) * 11;
          return (
            <mesh
              key={i}
              position={[Math.cos(a) * r, h * 0.45, Math.sin(a) * r]}
              rotation={[0, a, 0]}
            >
              <coneGeometry args={[28 + (i % 3) * 9, h, 5]} />
              <meshStandardMaterial color={i % 2 === 0 ? '#7c8ba1' : '#94a3b8'} roughness={0.92} />
            </mesh>
          );
        })}
      </group>

      {/* Silk Road connecting avenues */}
      <group position={[0, 0.01, 0]}>
        {/* Tashkent -> Fergana Avenue */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 72]} receiveShadow>
          <planeGeometry args={[10, 128]} />
          <meshStandardMaterial map={textures.roadStone} roughness={0.85} />
        </mesh>
        {/* Tashkent -> Samarkand Diagonal */}
        <mesh
          rotation={[-Math.PI / 2, 0, Math.atan2(-110, -90)]}
          position={[-55, 0, -45]}
          receiveShadow
        >
          <planeGeometry args={[9, 146]} />
          <meshStandardMaterial map={textures.roadStone} roughness={0.85} />
        </mesh>
        {/* Tashkent -> Shahrisabz Diagonal */}
        <mesh
          rotation={[-Math.PI / 2, 0, Math.atan2(115, -85)]}
          position={[57, 0, -42]}
          receiveShadow
        >
          <planeGeometry args={[9, 145]} />
          <meshStandardMaterial map={textures.roadStone} roughness={0.85} />
        </mesh>
        {/* Samarkand -> Bukhara */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-115, 0, -4]} receiveShadow>
          <planeGeometry args={[9, 165]} />
          <meshStandardMaterial map={textures.roadStone} roughness={0.85} />
        </mesh>
        {/* Bukhara -> Khiva */}
        <mesh rotation={[-Math.PI / 2, 0, Math.PI / 2]} position={[0, 0, 84]} receiveShadow>
          <planeGeometry args={[9, 230]} />
          <meshStandardMaterial map={textures.roadStone} roughness={0.85} />
        </mesh>
      </group>

      {/* =======================================================
          1. TASHKENT — Amir Temur Square & Tashkent City (0, 0, 0)
         ======================================================= */}
      <group position={[0, 0, 0]}>
        {/* Grand Circular Plaza */}
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[34, 34.4, 0.08, 48]} />
          <meshStandardMaterial map={textures.plazaStone} roughness={0.78} />
        </mesh>
        {/* Manicured Green Lawn Ring */}
        <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <ringGeometry args={[16, 26, 48]} />
          <meshStandardMaterial map={textures.grass} roughness={0.88} />
        </mesh>
        {/* Amir Temur Monument Plinth & Bronze Silhouette */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.9, 0]} castShadow receiveShadow>
            <boxGeometry args={[6.4, 1.8, 6.4]} />
            <meshStandardMaterial color="#4b5563" roughness={0.55} />
          </mesh>
          <mesh position={[0, 2.7, 0]} castShadow>
            <boxGeometry args={[3.4, 2.2, 4.4]} />
            <meshStandardMaterial color="#78716c" roughness={0.48} />
          </mesh>
          {/* Bronze Horse & Rider Composite Sculpture */}
          <mesh position={[0, 4.5, 0]} castShadow>
            <boxGeometry args={[1.1, 1.3, 2.7]} />
            <meshStandardMaterial color="#5c4028" roughness={0.32} metalness={0.78} />
          </mesh>
          <mesh position={[0, 5.2, 1.15]} rotation={[-0.45, 0, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.45, 1.4, 10]} />
            <meshStandardMaterial color="#5c4028" roughness={0.32} metalness={0.78} />
          </mesh>
          <mesh position={[0, 5.7, -0.1]} castShadow>
            <capsuleGeometry args={[0.35, 0.9, 6, 12]} />
            <meshStandardMaterial color="#6b4b2e" roughness={0.3} metalness={0.82} />
          </mesh>
          <mesh position={[0, 6.6, -0.1]} castShadow>
            <sphereGeometry args={[0.28, 12, 12]} />
            <meshStandardMaterial color="#6b4b2e" roughness={0.3} metalness={0.82} />
          </mesh>
        </group>

        {/* Grand Fountain in front of square */}
        <AnimatedFountain position={[0, 0, 26]} />

        {/* Tashkent City Modern Glass Skyscrapers */}
        <group position={[-35, 0, -31]}>
          <mesh position={[0, 18, 0]} castShadow>
            <boxGeometry args={[12, 36, 12]} />
            <meshPhysicalMaterial
              color="#0f2942"
              roughness={0.14}
              metalness={0.85}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[0, 36.6, 0]}>
            <boxGeometry args={[10, 1.2, 10]} />
            <meshStandardMaterial color="#38bdf8" emissive="#0284c7" emissiveIntensity={0.8} />
          </mesh>
        </group>
        <group position={[35, 0, -31]}>
          <mesh position={[0, 22, 0]} castShadow>
            <boxGeometry args={[11, 44, 11]} />
            <meshPhysicalMaterial
              color="#163554"
              roughness={0.12}
              metalness={0.88}
              clearcoat={1}
            />
          </mesh>
          <mesh position={[0, 44.5, 0]}>
            <cylinderGeometry args={[0.25, 0.25, 8, 8]} />
            <meshStandardMaterial color="#e2e8f0" metalness={0.9} roughness={0.2} />
          </mesh>
        </group>
        {/* Tashkent TV Tower Landmark */}
        <group position={[0, 0, -42]}>
          <mesh position={[0, 24, 0]} castShadow>
            <cylinderGeometry args={[1.1, 3.8, 48, 12]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.3} />
          </mesh>
          <mesh position={[0, 34, 0]}>
            <cylinderGeometry args={[4.4, 3.6, 4.2, 16]} />
            <meshStandardMaterial color="#0ea5e9" emissive="#0369a1" emissiveIntensity={0.4} />
          </mesh>
          <mesh position={[0, 52, 0]}>
            <cylinderGeometry args={[0.15, 0.7, 12, 8]} />
            <meshStandardMaterial color="#f43f5e" emissive="#e11d48" emissiveIntensity={0.6} />
          </mesh>
        </group>

        {/* Chorsu-inspired Turquoise Dome Pavilion */}
        <group position={[-28, 0, 10]}>
          <mesh position={[0, 2.2, 0]} castShadow>
            <cylinderGeometry args={[7.5, 7.8, 4.4, 24]} />
            <meshStandardMaterial color="#f1ebe1" roughness={0.7} />
          </mesh>
          <mesh position={[0, 4.4, 0]} castShadow>
            <sphereGeometry args={[7.4, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial map={textures.turquoiseTile} roughness={0.25} metalness={0.18} />
          </mesh>
        </group>

        {/* Benches around Amir Temur Square */}
        <RomanticBench position={[-8, 0, 6]} rotationY={Math.PI / 4} />
        <RomanticBench position={[8, 0, 6]} rotationY={-Math.PI / 4} />
        <RomanticBench position={[-8, 0, -6]} rotationY={(3 * Math.PI) / 4} />
        <RomanticBench position={[8, 0, -6]} rotationY={(-3 * Math.PI) / 4} />
      </group>

      {/* =======================================================
          2. SAMARKAND — Registan Square (-110, 0, -90)
         ======================================================= */}
      <group position={[-110, 0, -90]}>
        {/* Registan Marble & Stone Courtyard */}
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[74, 0.08, 72]} />
          <meshStandardMaterial map={textures.plazaStone} roughness={0.72} />
        </mesh>
        {/* Ulugh Beg Madrasah (West) */}
        <MadrasahBuilding position={[-27, 0, 0]} rotationY={Math.PI / 2} width={30} height={13} depth={10} />
        {/* Sher-Dor Madrasah (East) */}
        <MadrasahBuilding position={[27, 0, 0]} rotationY={-Math.PI / 2} width={30} height={13} depth={10} />
        {/* Tilya-Kori Madrasah (North) */}
        <MadrasahBuilding position={[0, 0, -27]} rotationY={0} width={34} height={14} depth={10} />
        {/* Central Reflective Pool */}
        <mesh position={[0, 0.06, -4]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[12, 8]} />
          <meshPhysicalMaterial color="#0e7490" roughness={0.08} clearcoat={1} />
        </mesh>
        <RomanticBench position={[-8, 0, 8]} rotationY={Math.PI / 2} />
        <RomanticBench position={[8, 0, 8]} rotationY={-Math.PI / 2} />
        <RomanticBench position={[0, 0, 14]} rotationY={Math.PI} />
      </group>

      {/* =======================================================
          3. BUKHARA — Kalyan Minaret & Lyabi-Hauz (-120, 0, 84)
         ======================================================= */}
      <group position={[-120, 0, 84]}>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[32, 32.5, 0.08, 36]} />
          <meshStandardMaterial map={textures.plazaStone} roughness={0.8} />
        </mesh>
        {/* Kalyan Minaret */}
        <group position={[-11, 0, -16]}>
          <mesh position={[0, 1.5, 0]} castShadow>
            <cylinderGeometry args={[3.4, 3.6, 3.0, 10]} />
            <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.8} />
          </mesh>
          <mesh position={[0, 14, 0]} castShadow>
            <cylinderGeometry args={[2.1, 3.3, 23, 24]} />
            <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.78} />
          </mesh>
          {/* Decorative turquoise ring */}
          <mesh position={[0, 23, 0]}>
            <cylinderGeometry args={[2.22, 2.22, 1.2, 24]} />
            <meshStandardMaterial map={textures.turquoiseTile} roughness={0.3} />
          </mesh>
          {/* Lantern rotunda */}
          <mesh position={[0, 26.5, 0]} castShadow>
            <cylinderGeometry args={[2.35, 2.15, 2.8, 16]} />
            <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.75} />
          </mesh>
          <mesh position={[0, 28.4, 0]}>
            <sphereGeometry args={[2.25, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#d97706" roughness={0.5} />
          </mesh>
        </group>

        {/* Po-i-Kalyan Trading Dome Arcade */}
        <group position={[12, 0, -14]}>
          <mesh position={[0, 3.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[18, 7, 10]} />
            <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.82} />
          </mesh>
          <mesh position={[0, 7.2, 0]}>
            <sphereGeometry args={[4.8, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial map={textures.turquoiseTile} roughness={0.32} />
          </mesh>
        </group>

        {/* Lyabi-Hauz Emerald Pond */}
        <group position={[0, 0, 0]}>
          <mesh position={[0, 0.2, 0]} receiveShadow>
            <boxGeometry args={[13, 0.5, 11]} />
            <meshStandardMaterial color="#a89f91" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.46, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <planeGeometry args={[11.6, 9.6]} />
            <meshPhysicalMaterial color="#0f766e" roughness={0.08} clearcoat={1} />
          </mesh>
        </group>

        {/* Traditional Chaikhana Tapchans */}
        <UzbekTapchan position={[11, 0, 0]} rotationY={-Math.PI / 2} />
        <UzbekTapchan position={[-11, 0, 0]} rotationY={Math.PI / 2} />
      </group>

      {/* =======================================================
          4. KHIVA — Ichan Kala Fortress (115, 0, 84)
         ======================================================= */}
      <group position={[115, 0, 84]}>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[62, 0.08, 62]} />
          <meshStandardMaterial map={textures.plazaStone} roughness={0.84} />
        </mesh>
        {/* Ichan Kala Fortress Walls */}
        {[
          [0, -28, 56, 4],
          [-28, 0, 4, 56],
          [28, 0, 4, 56],
        ].map(([wx, wz, ww, wd], i) => (
          <mesh key={i} position={[wx, 3.6, wz]} castShadow receiveShadow>
            <boxGeometry args={[ww, 7.2, wd]} />
            <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.88} />
          </mesh>
        ))}
        {/* West Gate Entrance */}
        <group position={[0, 0, 28]}>
          <mesh position={[-14, 3.6, 0]} castShadow>
            <boxGeometry args={[24, 7.2, 4]} />
            <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.88} />
          </mesh>
          <mesh position={[14, 3.6, 0]} castShadow>
            <boxGeometry args={[24, 7.2, 4]} />
            <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.88} />
          </mesh>
          <mesh position={[0, 7.2, 0]} castShadow>
            <boxGeometry args={[10, 3.2, 4.4]} />
            <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.85} />
          </mesh>
        </group>
        {/* Kalta Minor Turquoise Minaret */}
        <group position={[-11, 0, -6]}>
          <mesh position={[0, 8.5, 0]} castShadow>
            <cylinderGeometry args={[3.1, 4.1, 17, 28]} />
            <meshStandardMaterial map={textures.turquoiseTile} roughness={0.26} metalness={0.14} />
          </mesh>
          <mesh position={[0, 14.5, 0]}>
            <cylinderGeometry args={[3.35, 3.35, 1.5, 28]} />
            <meshStandardMaterial map={textures.majolica} roughness={0.35} />
          </mesh>
          <mesh position={[0, 17.3, 0]}>
            <cylinderGeometry args={[3.4, 3.1, 0.9, 28]} />
            <meshStandardMaterial color="#f59e0b" roughness={0.4} metalness={0.5} />
          </mesh>
        </group>
        {/* Juma Courtyard Pavilion */}
        <group position={[12, 0, -5]}>
          <mesh position={[0, 3.8, 0]} castShadow receiveShadow>
            <boxGeometry args={[12, 7.6, 14]} />
            <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.85} />
          </mesh>
          <mesh position={[0, 7.8, 0]}>
            <sphereGeometry args={[3.2, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshStandardMaterial color="#d4b483" roughness={0.8} />
          </mesh>
        </group>
        <RomanticBench position={[-7, 0, 8]} rotationY={Math.PI / 3} />
        <RomanticBench position={[7, 0, 8]} rotationY={-Math.PI / 3} />
      </group>

      {/* =======================================================
          5. SHAHRISABZ — Ak-Saray Palace (115, 0, -86)
         ======================================================= */}
      <group position={[115, 0, -86]}>
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <boxGeometry args={[62, 0.08, 62]} />
          <meshStandardMaterial map={textures.plazaStone} roughness={0.78} />
        </mesh>
        {/* Monumental Twin Ak-Saray Portal Piers */}
        {[-9.5, 9.5].map((px, i) => (
          <group key={i} position={[px, 0, -4]}>
            <mesh position={[0, 13, 0]} castShadow receiveShadow>
              <boxGeometry args={[6.4, 26, 7.2]} />
              <meshStandardMaterial map={textures.sandstoneBrick} roughness={0.78} />
            </mesh>
            <mesh position={[0, 13, 3.7]}>
              <boxGeometry args={[5.4, 24, 0.35]} />
              <meshStandardMaterial map={textures.majolica} roughness={0.38} />
            </mesh>
            <mesh position={[0, 26.3, 0]}>
              <boxGeometry args={[6.8, 0.8, 7.6]} />
              <meshStandardMaterial color="#d4af37" roughness={0.35} metalness={0.65} />
            </mesh>
          </group>
        ))}
        {/* Connecting Arch Remnant */}
        <mesh position={[0, 23.5, -4]} castShadow>
          <boxGeometry args={[14, 4.2, 6.4]} />
          <meshStandardMaterial map={textures.majolica} roughness={0.42} />
        </mesh>
        {/* Terraced Rose Garden Lawns */}
        <mesh position={[-15, 0.04, 12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[14, 18]} />
          <meshStandardMaterial map={textures.grass} roughness={0.88} />
        </mesh>
        <mesh position={[15, 0.04, 12]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[14, 18]} />
          <meshStandardMaterial map={textures.grass} roughness={0.88} />
        </mesh>
        <RomanticBench position={[-7, 0, 10]} rotationY={Math.PI / 2} />
        <RomanticBench position={[7, 0, 10]} rotationY={-Math.PI / 2} />
      </group>

      {/* =======================================================
          6. FERGANA — Botanical Green Parks & Canal (0, 0, 132)
         ======================================================= */}
      <group position={[0, 0, 132]}>
        {/* Lush Emerald Park Meadow */}
        <mesh position={[0, 0.02, 0]} receiveShadow>
          <cylinderGeometry args={[38, 38.4, 0.08, 48]} />
          <meshStandardMaterial map={textures.grass} roughness={0.88} />
        </mesh>
        {/* Shimmering Turquoise Canal */}
        <mesh position={[0, 0.06, 8]} rotation={[-Math.PI / 2, 0, 0]}>
          <planeGeometry args={[64, 7]} />
          <meshPhysicalMaterial color="#06b6d4" roughness={0.08} clearcoat={1} />
        </mesh>
        {/* Romantic Arched Wooden Bridge over Canal */}
        <group position={[0, 0, 8]}>
          <mesh position={[0, 0.55, 0]} castShadow receiveShadow>
            <boxGeometry args={[4.4, 0.25, 9.2]} />
            <meshStandardMaterial color="#92400e" roughness={0.68} />
          </mesh>
          {[-2.05, 2.05].map((rx, idx) => (
            <mesh key={idx} position={[rx, 1.15, 0]} castShadow>
              <boxGeometry args={[0.14, 0.95, 9.2]} />
              <meshStandardMaterial color="#78350f" roughness={0.7} />
            </mesh>
          ))}
        </group>
        {/* White Marble Romantic Gazebo */}
        <group position={[0, 0, -6]}>
          <mesh position={[0, 0.18, 0]} receiveShadow>
            <cylinderGeometry args={[4.2, 4.5, 0.36, 24]} />
            <meshStandardMaterial color="#f8fafc" roughness={0.45} />
          </mesh>
          {[0, 1, 2, 3, 4, 5].map((idx) => {
            const a = (idx / 6) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[Math.cos(a) * 3.3, 2.2, Math.sin(a) * 3.3]}
                castShadow
              >
                <cylinderGeometry args={[0.2, 0.24, 4.0, 12]} />
                <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
              </mesh>
            );
          })}
          <mesh position={[0, 4.3, 0]} castShadow>
            <coneGeometry args={[4.4, 2.2, 16]} />
            <meshStandardMaterial color="#0d9488" roughness={0.35} metalness={0.2} />
          </mesh>
        </group>
        {/* Rose Pergola Archways */}
        {[-12, 12].map((px, i) => (
          <group key={i} position={[px, 0, 18]}>
            <mesh position={[-1.8, 1.8, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.12, 3.6, 8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
            <mesh position={[1.8, 1.8, 0]} castShadow>
              <cylinderGeometry args={[0.12, 0.12, 3.6, 8]} />
              <meshStandardMaterial color="#f8fafc" roughness={0.5} />
            </mesh>
            <mesh position={[0, 3.6, 0]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.16, 0.16, 4.2, 8]} />
              <meshStandardMaterial color="#f43f5e" roughness={0.6} />
            </mesh>
          </group>
        ))}
        <RomanticBench position={[-6, 0, 2]} rotationY={Math.PI / 2} />
        <RomanticBench position={[6, 0, 2]} rotationY={-Math.PI / 2} />
      </group>

      {/* Instanced Foliage, Flowers & Lanterns */}
      <InstancedFoliageAndLamps />
    </group>
  );
};
