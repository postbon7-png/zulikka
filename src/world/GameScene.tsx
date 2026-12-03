import React, { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import type {
  AnimationState,
  AvatarConfig,
  CityId,
  HeartBurstEvent,
  RemotePlayerState,
} from '../types/game.ts';
import { UzbekistanWorld } from './UzbekistanWorld.tsx';
import { Avatar3D } from './Avatar3D.tsx';
import { HeartParticles } from './HeartParticles.tsx';
import { WorldChallenges } from './WorldChallenges.tsx';
import { WORLD_GEMS, WORLD_PHOTO_ZONES } from './challenges.ts';
import {
  detectNearestCity,
  getCityById,
  WORLD_BOUND,
  WORLD_COLLIDERS,
} from './cities.ts';

export interface MobileInputState {
  moveX: number;
  moveY: number;
  sprint: boolean;
  jumpRequested: boolean;
}

interface GameSceneProps {
  inGame: boolean;
  localId: string;
  localName: string;
  localAvatar: AvatarConfig;
  localEmote: AnimationState | null;
  onClearEmote: () => void;
  teleportTarget: { cityId: CityId; seq: number } | null;
  onCurrentCityChange: (cityId: CityId) => void;
  onPositionUpdate: (pos: { x: number; y: number; z: number }) => void;
  onSyncTransform: (state: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    cityId: CityId;
    animation: AnimationState;
  }) => void;
  remotePlayers: RemotePlayerState[];
  speechBubbles: Record<string, string>;
  heartBursts: HeartBurstEvent[];
  currentCityId: CityId;
  collectedGemIds: string[];
  completedChallengeIds: string[];
  onCollectGem: (gemId: string) => void;
  onVisitCity: (cityId: CityId) => void;
  onCompleteChallenge: (challengeId: string) => void;
  mobileInputRef: React.MutableRefObject<MobileInputState>;
  photoMode: boolean;
  onCanvasReady: (captureFn: () => string | null) => void;
}

function collidesWithWorld(x: number, z: number): boolean {
  if (x < -WORLD_BOUND || x > WORLD_BOUND || z < -WORLD_BOUND || z > WORLD_BOUND) {
    return true;
  }
  const r = 0.55;
  for (const c of WORLD_COLLIDERS) {
    if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) {
      return true;
    }
  }
  return false;
}

const _camGoal = new THREE.Vector3();
const _lookGoal = new THREE.Vector3();

const LocalPlayerAndCamera: React.FC<{
  inGame: boolean;
  localId: string;
  localName: string;
  localAvatar: AvatarConfig;
  localEmote: AnimationState | null;
  onClearEmote: () => void;
  teleportTarget: { cityId: CityId; seq: number } | null;
  onCurrentCityChange: (cityId: CityId) => void;
  onPositionUpdate: (pos: { x: number; y: number; z: number }) => void;
  onSyncTransform: (state: {
    x: number;
    y: number;
    z: number;
    rotY: number;
    cityId: CityId;
    animation: AnimationState;
  }) => void;
  speechBubble?: string;
  mobileInputRef: React.MutableRefObject<MobileInputState>;
  photoMode: boolean;
  remotePlayers: RemotePlayerState[];
  currentCityId: CityId;
  collectedGemIds: string[];
  completedChallengeIds: string[];
  onCollectGem: (gemId: string) => void;
  onVisitCity: (cityId: CityId) => void;
  onCompleteChallenge: (challengeId: string) => void;
}> = ({
  inGame,
  localName,
  localAvatar,
  localEmote,
  onClearEmote,
  teleportTarget,
  onCurrentCityChange,
  onPositionUpdate,
  onSyncTransform,
  speechBubble,
  mobileInputRef,
  photoMode,
  remotePlayers,
  currentCityId,
  collectedGemIds,
  completedChallengeIds,
  onCollectGem,
  onVisitCity,
  onCompleteChallenge,
}) => {
  const { camera, gl } = useThree();
  const groupRef = useRef<THREE.Group>(null);
  const posRef = useRef(new THREE.Vector3(-110, 0, -68));
  const velYRef = useRef(0);
  const groundedRef = useRef(true);
  const rotYRef = useRef(Math.PI);
  const camYawRef = useRef(0);
  const camPitchRef = useRef(0.32);
  const camDistRef = useRef(7.2);
  const keysRef = useRef<Record<string, boolean>>({});
  const draggingRef = useRef(false);
  const lastPointerRef = useRef({ x: 0, y: 0 });
  const animRef = useRef<AnimationState>('idle');
  const [renderAnim, setRenderAnim] = React.useState<AnimationState>('idle');
  const lastCityRef = useRef<CityId>('samarkand');
  const lastSyncRef = useRef(0);
  const lastTeleportSeqRef = useRef(-1);

  // Handle city teleportation
  useEffect(() => {
    if (!teleportTarget || teleportTarget.seq === lastTeleportSeqRef.current) return;
    lastTeleportSeqRef.current = teleportTarget.seq;
    const city = getCityById(teleportTarget.cityId);
    posRef.current.set(city.spawn[0], city.spawn[1], city.spawn[2]);
    velYRef.current = 0;
    groundedRef.current = true;
    rotYRef.current = Math.PI;
    camYawRef.current = 0;
    lastCityRef.current = city.id;
    onCurrentCityChange(city.id);
    onPositionUpdate({
      x: posRef.current.x,
      y: posRef.current.y,
      z: posRef.current.z,
    });
    onSyncTransform({
      x: posRef.current.x,
      y: posRef.current.y,
      z: posRef.current.z,
      rotY: rotYRef.current,
      cityId: city.id,
      animation: 'idle',
    });
  }, [teleportTarget, onCurrentCityChange, onPositionUpdate, onSyncTransform]);

  // Snap to bench/tapchan if user triggers sit near one
  useEffect(() => {
    if (localEmote === 'sit') {
      const nearestCity = detectNearestCity(posRef.current.x, posRef.current.z);
      for (const [sx, sy, sz, sRot] of nearestCity.sitSpots) {
        const dx = posRef.current.x - sx;
        const dz = posRef.current.z - sz;
        if (dx * dx + dz * dz < 9) {
          posRef.current.set(sx, sy, sz);
          rotYRef.current = sRot;
          break;
        }
      }
    }
    // If hugging or holding hands near a partner, face or stand beside them warmly
    if ((localEmote === 'hug' || localEmote === 'hold_hands') && remotePlayers.length > 0) {
      let closest: RemotePlayerState | null = null;
      let minDist = 16;
      for (const rp of remotePlayers) {
        const dx = rp.x - posRef.current.x;
        const dz = rp.z - posRef.current.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < minDist) {
          minDist = d2;
          closest = rp;
        }
      }
      if (closest) {
        const angleToPartner = Math.atan2(
          closest.x - posRef.current.x,
          closest.z - posRef.current.z
        );
        rotYRef.current = localEmote === 'hug' ? angleToPartner : closest.rotY;
      }
    }
  }, [localEmote, remotePlayers]);

  // Keyboard & pointer listeners
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      keysRef.current[e.code] = true;
    };
    const onKeyUp = (e: KeyboardEvent) => {
      keysRef.current[e.code] = false;
    };

    const dom = gl.domElement;
    const onPointerDown = (e: PointerEvent) => {
      draggingRef.current = true;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!draggingRef.current) return;
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      camYawRef.current -= dx * 0.0065;
      camPitchRef.current = THREE.MathUtils.clamp(
        camPitchRef.current + dy * 0.005,
        0.05,
        1.15
      );
    };
    const onPointerUp = () => {
      draggingRef.current = false;
    };
    const onWheel = (e: WheelEvent) => {
      camDistRef.current = THREE.MathUtils.clamp(
        camDistRef.current + e.deltaY * 0.005,
        3.5,
        16
      );
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    dom.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    dom.addEventListener('wheel', onWheel, { passive: true });

    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      dom.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      dom.removeEventListener('wheel', onWheel);
    };
  }, [gl]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);

    if (!inGame) {
      // Live scenic orbit of Samarkand Registan Square behind the lobby
      const t = clock.getElapsedTime() * 0.14;
      _camGoal.set(-110 + Math.sin(t) * 26, 12, -90 + Math.cos(t) * 26);
      camera.position.lerp(_camGoal, 0.06);
      camera.lookAt(-110, 4, -95);
      return;
    }

    const keys = keysRef.current;
    const mob = mobileInputRef.current;

    let forwardInput = 0;
    let rightInput = 0;
    if (keys['KeyW'] || keys['ArrowUp']) forwardInput += 1;
    if (keys['KeyS'] || keys['ArrowDown']) forwardInput -= 1;
    if (keys['KeyD'] || keys['ArrowRight']) rightInput += 1;
    if (keys['KeyA'] || keys['ArrowLeft']) rightInput -= 1;

    if (Math.abs(mob.moveX) > 0.08 || Math.abs(mob.moveY) > 0.08) {
      rightInput += mob.moveX;
      forwardInput += mob.moveY;
    }

    const isMoving = Math.abs(forwardInput) > 0.05 || Math.abs(rightInput) > 0.05;
    const isSprinting =
      Boolean(keys['ShiftLeft'] || keys['ShiftRight'] || mob.sprint) && isMoving;
    const wantsJump = Boolean(keys['Space'] || mob.jumpRequested);
    if (mob.jumpRequested) mob.jumpRequested = false;

    if (isMoving && localEmote) {
      onClearEmote();
    }

    if (wantsJump && groundedRef.current) {
      velYRef.current = 7.4;
      groundedRef.current = false;
      if (localEmote) onClearEmote();
    }

    // Horizontal movement relative to camera yaw
    if (isMoving) {
      const moveAngle = Math.atan2(rightInput, forwardInput);
      const worldMoveDir = camYawRef.current + Math.PI + moveAngle;
      const speed = isSprinting ? 10.5 : 5.6;
      const vx = Math.sin(worldMoveDir) * speed * dt;
      const vz = Math.cos(worldMoveDir) * speed * dt;

      const nextX = posRef.current.x + vx;
      const nextZ = posRef.current.z + vz;
      if (!collidesWithWorld(nextX, posRef.current.z)) {
        posRef.current.x = nextX;
      }
      if (!collidesWithWorld(posRef.current.x, nextZ)) {
        posRef.current.z = nextZ;
      }

      // Smoothly turn character toward travel direction
      let diff = worldMoveDir - rotYRef.current;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      rotYRef.current += diff * Math.min(1, dt * 12);
    }

    // Vertical gravity
    if (!groundedRef.current || posRef.current.y > 0) {
      velYRef.current -= 19.5 * dt;
      posRef.current.y += velYRef.current * dt;
      if (posRef.current.y <= 0) {
        posRef.current.y = 0;
        velYRef.current = 0;
        groundedRef.current = true;
      }
    }

    // Determine animation state
    let nextAnim: AnimationState = 'idle';
    if (!groundedRef.current) nextAnim = 'jump';
    else if (isMoving) nextAnim = isSprinting ? 'run' : 'walk';
    else if (localEmote) nextAnim = localEmote;

    if (nextAnim !== animRef.current) {
      animRef.current = nextAnim;
      setRenderAnim(nextAnim);
    }

    if (groupRef.current) {
      groupRef.current.position.copy(posRef.current);
      groupRef.current.rotation.y = rotYRef.current;
    }

    // Smooth third-person camera follow
    const camX =
      posRef.current.x +
      Math.sin(camYawRef.current) * Math.cos(camPitchRef.current) * camDistRef.current;
    const camY =
      posRef.current.y + 1.5 + Math.sin(camPitchRef.current) * camDistRef.current;
    const camZ =
      posRef.current.z +
      Math.cos(camYawRef.current) * Math.cos(camPitchRef.current) * camDistRef.current;

    _camGoal.set(camX, Math.max(0.8, camY), camZ);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, _camGoal.x, 10, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, _camGoal.y, 10, dt);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, _camGoal.z, 10, dt);

    _lookGoal.set(posRef.current.x, posRef.current.y + 1.35, posRef.current.z);
    camera.lookAt(_lookGoal);

    // Detect city region changes & challenge zones / gems
    const nearest = detectNearestCity(posRef.current.x, posRef.current.z);
    if (nearest.id !== lastCityRef.current) {
      lastCityRef.current = nearest.id;
      onCurrentCityChange(nearest.id);
    }
    onVisitCity(nearest.id);

    // Check collectible gems proximity for current chosen city
    for (const gem of WORLD_GEMS) {
      if (gem.cityId !== currentCityId || collectedGemIds.includes(gem.id)) continue;
      const gx = posRef.current.x - gem.x;
      const gz = posRef.current.z - gem.z;
      if (gx * gx + gz * gz < 4.5) {
        onCollectGem(gem.id);
      }
    }

    // Check city landmark challenge zones for current chosen city
    for (const zone of WORLD_PHOTO_ZONES) {
      if (zone.cityId !== currentCityId || completedChallengeIds.includes(zone.challengeId)) continue;
      const zx = posRef.current.x - zone.x;
      const zz = posRef.current.z - zone.z;
      if (zx * zx + zz * zz <= zone.radius * zone.radius) {
        onCompleteChallenge(zone.challengeId);
      }
    }

    // Throttled network state sync (~18Hz)
    const now = performance.now();
    if (now - lastSyncRef.current > 55) {
      lastSyncRef.current = now;
      onPositionUpdate({
        x: posRef.current.x,
        y: posRef.current.y,
        z: posRef.current.z,
      });
      onSyncTransform({
        x: Number(posRef.current.x.toFixed(2)),
        y: Number(posRef.current.y.toFixed(2)),
        z: Number(posRef.current.z.toFixed(2)),
        rotY: Number(rotYRef.current.toFixed(3)),
        cityId: lastCityRef.current,
        animation: nextAnim,
      });
    }
  });

  if (!inGame) return null;

  return (
    <group ref={groupRef} position={[posRef.current.x, posRef.current.y, posRef.current.z]}>
      <Avatar3D
        avatar={localAvatar}
        animation={renderAnim}
        name={localName}
        online
        isLocal
        speechBubble={speechBubble}
        hideHtml={photoMode}
      />
    </group>
  );
};

const RemotePlayerMesh: React.FC<{
  player: RemotePlayerState;
  speechBubble?: string;
  hideHtml: boolean;
}> = ({ player, speechBubble, hideHtml }) => {
  const groupRef = useRef<THREE.Group>(null);
  const initializedRef = useRef(false);

  useFrame((_state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    if (!initializedRef.current) {
      groupRef.current.position.set(player.x, player.y, player.z);
      groupRef.current.rotation.y = player.rotY;
      initializedRef.current = true;
      return;
    }
    groupRef.current.position.x = THREE.MathUtils.damp(groupRef.current.position.x, player.x, 10, dt);
    groupRef.current.position.y = THREE.MathUtils.damp(groupRef.current.position.y, player.y, 10, dt);
    groupRef.current.position.z = THREE.MathUtils.damp(groupRef.current.position.z, player.z, 10, dt);

    let diff = player.rotY - groupRef.current.rotation.y;
    while (diff > Math.PI) diff -= Math.PI * 2;
    while (diff < -Math.PI) diff += Math.PI * 2;
    groupRef.current.rotation.y += diff * Math.min(1, dt * 10);
  });

  return (
    <group ref={groupRef}>
      <Avatar3D
        avatar={player.avatar}
        animation={player.animation}
        name={player.name}
        online={player.online}
        speechBubble={speechBubble}
        hideHtml={hideHtml}
      />
    </group>
  );
};

const ScreenshotBridge: React.FC<{
  onCanvasReady: (captureFn: () => string | null) => void;
}> = ({ onCanvasReady }) => {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    onCanvasReady(() => {
      try {
        gl.render(scene, camera);
        return gl.domElement.toDataURL('image/png');
      } catch {
        return null;
      }
    });
  }, [gl, scene, camera, onCanvasReady]);
  return null;
};

export const GameScene: React.FC<GameSceneProps> = (props) => {
  const isSoftwareGl = useMemo(() => {
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) return true;
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      const rendererName = ext ? String(gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : '';
      gl.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName);
    } catch {
      return false;
    }
  }, []);

  return (
    <div className="fixed inset-0 w-full h-full z-0">
      <Canvas
        shadows={!isSoftwareGl}
        dpr={isSoftwareGl ? 1 : [1, 2]}
        camera={{ fov: 55, near: 0.2, far: 450, position: [-110, 10, -56] }}
        gl={{
          antialias: !isSoftwareGl,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.08,
        }}
      >
        <UzbekistanWorld />
        <WorldChallenges
          currentCityId={props.currentCityId}
          collectedGemIds={props.collectedGemIds}
          completedChallengeIds={props.completedChallengeIds}
          hideHtml={props.photoMode || !props.inGame}
        />
        <LocalPlayerAndCamera
          inGame={props.inGame}
          localId={props.localId}
          localName={props.localName}
          localAvatar={props.localAvatar}
          localEmote={props.localEmote}
          onClearEmote={props.onClearEmote}
          teleportTarget={props.teleportTarget}
          onCurrentCityChange={props.onCurrentCityChange}
          onPositionUpdate={props.onPositionUpdate}
          onSyncTransform={props.onSyncTransform}
          speechBubble={props.speechBubbles[props.localId]}
          mobileInputRef={props.mobileInputRef}
          photoMode={props.photoMode}
          remotePlayers={props.remotePlayers}
          currentCityId={props.currentCityId}
          collectedGemIds={props.collectedGemIds}
          completedChallengeIds={props.completedChallengeIds}
          onCollectGem={props.onCollectGem}
          onVisitCity={props.onVisitCity}
          onCompleteChallenge={props.onCompleteChallenge}
        />
        {props.inGame &&
          props.remotePlayers.map((rp) => (
            <RemotePlayerMesh
              key={rp.id}
              player={rp}
              speechBubble={props.speechBubbles[rp.id]}
              hideHtml={props.photoMode}
            />
          ))}
        <HeartParticles bursts={props.heartBursts} />
        <ScreenshotBridge onCanvasReady={props.onCanvasReady} />
      </Canvas>
    </div>
  );
};
