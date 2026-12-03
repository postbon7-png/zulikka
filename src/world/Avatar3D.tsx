import React, { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import type { AnimationState, AvatarConfig } from '../types/game.ts';
import { getWorldTextures } from './textures.ts';

interface Avatar3DProps {
  avatar: AvatarConfig;
  animation: AnimationState;
  name?: string;
  online?: boolean;
  speechBubble?: string | null;
  showLabel?: boolean;
  isLocal?: boolean;
  hideHtml?: boolean;
}

export const Avatar3D: React.FC<Avatar3DProps> = ({
  avatar,
  animation,
  name,
  online = true,
  speechBubble,
  showLabel = true,
  isLocal = false,
  hideHtml = false,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const hipsRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);

  const textures = useMemo(() => getWorldTextures(), []);
  const isFemale = avatar.gender === 'female';
  const shoulderWidth = isFemale ? 0.21 : 0.255;
  const waistWidth = isFemale ? 0.145 : 0.18;
  const chestWidth = isFemale ? 0.175 : 0.22;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();

    let hipY = 0;
    let hipRotY = 0;
    let torsoRotX = 0;
    let torsoRotZ = 0;
    let headRotX = 0;
    let headRotY = 0;
    let lArmX = 0;
    let rArmX = 0;
    let lArmZ = 0.1;
    let rArmZ = -0.1;
    let lLegX = 0;
    let rLegX = 0;

    switch (animation) {
      case 'walk': {
        const s = Math.sin(t * 7.5);
        hipY = Math.abs(Math.cos(t * 7.5)) * 0.04;
        torsoRotX = 0.06;
        lLegX = s * 0.55;
        rLegX = -s * 0.55;
        lArmX = -s * 0.45;
        rArmX = s * 0.45;
        break;
      }
      case 'run': {
        const s = Math.sin(t * 12.5);
        hipY = Math.abs(Math.cos(t * 12.5)) * 0.08;
        torsoRotX = 0.18;
        lLegX = s * 0.92;
        rLegX = -s * 0.92;
        lArmX = -s * 0.85;
        rArmX = s * 0.85;
        break;
      }
      case 'jump': {
        hipY = 0.06;
        torsoRotX = -0.08;
        lLegX = -0.38;
        rLegX = 0.25;
        lArmX = -0.7;
        rArmX = -0.7;
        lArmZ = 0.45;
        rArmZ = -0.45;
        break;
      }
      case 'sit': {
        hipY = -0.42;
        torsoRotX = -0.06;
        lLegX = -1.42;
        rLegX = -1.42;
        lArmX = -0.35;
        rArmX = -0.35;
        lArmZ = 0.18;
        rArmZ = -0.18;
        break;
      }
      case 'dance': {
        hipY = Math.abs(Math.sin(t * 5.2)) * 0.08;
        hipRotY = Math.sin(t * 2.6) * 0.45;
        torsoRotZ = Math.sin(t * 5.2) * 0.1;
        headRotY = Math.sin(t * 2.6) * 0.2;
        lArmX = -1.55 + Math.sin(t * 5.2) * 0.45;
        rArmX = -1.55 - Math.sin(t * 5.2) * 0.45;
        lArmZ = 0.55 + Math.cos(t * 5.2) * 0.25;
        rArmZ = -0.55 - Math.cos(t * 5.2) * 0.25;
        lLegX = Math.sin(t * 5.2) * 0.25;
        rLegX = -Math.sin(t * 5.2) * 0.25;
        break;
      }
      case 'hug': {
        hipY = Math.sin(t * 3) * 0.02;
        torsoRotX = 0.12;
        headRotX = 0.14;
        headRotY = 0.12;
        lArmX = -1.15;
        rArmX = -1.15;
        lArmZ = -0.35 + Math.sin(t * 4) * 0.06;
        rArmZ = 0.35 - Math.sin(t * 4) * 0.06;
        break;
      }
      case 'hold_hands': {
        hipY = Math.sin(t * 2.4) * 0.015;
        headRotY = isFemale ? -0.15 : 0.15;
        rArmX = -0.35;
        rArmZ = -0.52;
        lArmX = 0.08;
        lArmZ = 0.15;
        break;
      }
      default: {
        // Gentle idle breathing
        hipY = Math.sin(t * 2.1) * 0.012;
        torsoRotX = Math.sin(t * 2.1) * 0.015;
        headRotY = Math.sin(t * 0.7) * 0.08;
        lArmZ = 0.1 + Math.sin(t * 2.1) * 0.02;
        rArmZ = -0.1 - Math.sin(t * 2.1) * 0.02;
      }
    }

    const k = 12;
    if (hipsRef.current) {
      hipsRef.current.position.y = THREE.MathUtils.damp(hipsRef.current.position.y, hipY, k, dt);
      hipsRef.current.rotation.y = THREE.MathUtils.damp(hipsRef.current.rotation.y, hipRotY, k, dt);
    }
    if (torsoRef.current) {
      torsoRef.current.rotation.x = THREE.MathUtils.damp(torsoRef.current.rotation.x, torsoRotX, k, dt);
      torsoRef.current.rotation.z = THREE.MathUtils.damp(torsoRef.current.rotation.z, torsoRotZ, k, dt);
    }
    if (headRef.current) {
      headRef.current.rotation.x = THREE.MathUtils.damp(headRef.current.rotation.x, headRotX, k, dt);
      headRef.current.rotation.y = THREE.MathUtils.damp(headRef.current.rotation.y, headRotY, k, dt);
    }
    if (leftArmRef.current && rightArmRef.current) {
      leftArmRef.current.rotation.x = THREE.MathUtils.damp(leftArmRef.current.rotation.x, lArmX, k, dt);
      rightArmRef.current.rotation.x = THREE.MathUtils.damp(rightArmRef.current.rotation.x, rArmX, k, dt);
      leftArmRef.current.rotation.z = THREE.MathUtils.damp(leftArmRef.current.rotation.z, lArmZ, k, dt);
      rightArmRef.current.rotation.z = THREE.MathUtils.damp(rightArmRef.current.rotation.z, rArmZ, k, dt);
    }
    if (leftLegRef.current && rightLegRef.current) {
      leftLegRef.current.rotation.x = THREE.MathUtils.damp(leftLegRef.current.rotation.x, lLegX, k, dt);
      rightLegRef.current.rotation.x = THREE.MathUtils.damp(rightLegRef.current.rotation.x, rLegX, k, dt);
    }
  });

  const isTraditional = avatar.outfitStyle === 1;
  const outfitMap = isTraditional ? textures.ikatPattern : null;

  return (
    <group ref={rootRef}>
      {/* Contact shadow disc on ground */}
      <mesh position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.42, 20]} />
        <meshBasicMaterial color="#0f172a" transparent opacity={0.32} depthWrite={false} />
      </mesh>

      {/* Floating Nameplate & Live Chat Speech Bubble */}
      {!hideHtml && (showLabel || speechBubble) && (
        <Html position={[0, 2.15, 0]} center distanceFactor={11} zIndexRange={[10, 0]}>
          <div className="flex flex-col items-center gap-1.5 pointer-events-none select-none">
            {speechBubble && (
              <div className="max-w-[220px] px-3 py-1.5 rounded-xl bg-white/95 text-slate-900 text-xs font-medium shadow-lg border border-rose-200/80 text-center leading-snug animate-fade-in">
                {speechBubble}
              </div>
            )}
            {showLabel && name && (
              <div className="px-2.5 py-0.5 rounded-md bg-slate-950/85 border border-white/15 text-[11px] font-medium text-white whitespace-nowrap shadow-md flex items-center gap-1.5">
                <span className={online ? 'text-teal-300' : 'text-slate-400'}>
                  {isLocal ? 'Siz' : online ? 'Onlayn' : 'Oflayn'}
                </span>
                <span className="text-white/40">·</span>
                <span>{name}</span>
              </div>
            )}
          </div>
        </Html>
      )}

      {/* Articulated Character Hierarchy (height ~1.75m) */}
      <group ref={hipsRef}>
        {/* Pelvis / Skirt */}
        {isFemale && (avatar.outfitStyle === 0 || avatar.outfitStyle === 1 || avatar.outfitStyle === 2) ? (
          <mesh position={[0, 0.74, 0]} castShadow>
            <cylinderGeometry
              args={[
                waistWidth * 0.98,
                avatar.outfitStyle === 2 ? 0.36 : 0.28,
                avatar.outfitStyle === 2 ? 0.62 : 0.44,
                16,
              ]}
            />
            <meshStandardMaterial
              color={isTraditional ? '#ffffff' : avatar.outfitColor}
              map={outfitMap}
              roughness={0.72}
            />
          </mesh>
        ) : (
          <mesh position={[0, 0.78, 0]} castShadow>
            <boxGeometry args={[waistWidth * 1.9, 0.22, 0.22]} />
            <meshStandardMaterial color="#1e293b" roughness={0.78} />
          </mesh>
        )}

        {/* Legs */}
        <group ref={leftLegRef} position={[-0.095, 0.76, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.52, 6, 10]} />
            <meshStandardMaterial
              color={isFemale && avatar.outfitStyle !== 3 ? avatar.skinTone : '#1e293b'}
              roughness={0.75}
            />
          </mesh>
          {/* Shoe */}
          <mesh position={[0, -0.71, 0.04]} castShadow>
            <boxGeometry args={[0.12, 0.09, 0.22]} />
            <meshStandardMaterial color="#111827" roughness={0.45} />
          </mesh>
        </group>

        <group ref={rightLegRef} position={[0.095, 0.76, 0]}>
          <mesh position={[0, -0.34, 0]} castShadow>
            <capsuleGeometry args={[0.068, 0.52, 6, 10]} />
            <meshStandardMaterial
              color={isFemale && avatar.outfitStyle !== 3 ? avatar.skinTone : '#1e293b'}
              roughness={0.75}
            />
          </mesh>
          <mesh position={[0, -0.71, 0.04]} castShadow>
            <boxGeometry args={[0.12, 0.09, 0.22]} />
            <meshStandardMaterial color="#111827" roughness={0.45} />
          </mesh>
        </group>

        {/* Torso */}
        <group ref={torsoRef} position={[0, 0.86, 0]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[chestWidth, waistWidth, 0.48, 16]} />
            <meshStandardMaterial
              color={isTraditional ? '#ffffff' : avatar.outfitColor}
              map={outfitMap}
              roughness={0.7}
            />
          </mesh>
          {/* Accent Collar / Belt Sash */}
          <mesh position={[0, 0.02, 0]}>
            <cylinderGeometry args={[waistWidth + 0.012, waistWidth + 0.012, 0.07, 16]} />
            <meshStandardMaterial color={avatar.accentColor} roughness={0.45} metalness={0.35} />
          </mesh>
          <mesh position={[0, 0.47, 0.03]}>
            <torusGeometry args={[0.09, 0.022, 8, 16]} />
            <meshStandardMaterial color={avatar.accentColor} roughness={0.45} />
          </mesh>

          {/* Optional Scarf Accessory */}
          {avatar.accessory === 'scarf' && (
            <group position={[0, 0.48, 0]}>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.125, 0.04, 10, 18]} />
                <meshStandardMaterial color={avatar.accentColor} roughness={0.85} />
              </mesh>
              <mesh position={[0.08, -0.14, 0.12]} rotation={[0.15, 0, -0.1]}>
                <boxGeometry args={[0.07, 0.26, 0.03]} />
                <meshStandardMaterial color={avatar.accentColor} roughness={0.85} />
              </mesh>
            </group>
          )}

          {/* Neck */}
          <mesh position={[0, 0.53, 0]}>
            <cylinderGeometry args={[0.055, 0.065, 0.12, 12]} />
            <meshStandardMaterial color={avatar.skinTone} roughness={0.62} />
          </mesh>

          {/* Head */}
          <group ref={headRef} position={[0, 0.72, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.185, 22, 18]} />
              <meshStandardMaterial color={avatar.skinTone} roughness={0.6} />
            </mesh>

            {/* Eyes */}
            {[-0.065, 0.065].map((ex, idx) => (
              <group key={idx} position={[ex, 0.02, 0.155]}>
                <mesh>
                  <sphereGeometry args={[0.026, 10, 10]} />
                  <meshStandardMaterial color="#18181b" roughness={0.15} />
                </mesh>
                <mesh position={[0.008, 0.008, 0.02]}>
                  <sphereGeometry args={[0.008, 6, 6]} />
                  <meshBasicMaterial color="#ffffff" />
                </mesh>
              </group>
            ))}

            {/* Soft Rosy Cheeks */}
            {[-0.1, 0.1].map((cx, idx) => (
              <mesh key={idx} position={[cx, -0.028, 0.14]} scale={[1.2, 0.7, 0.5]}>
                <sphereGeometry args={[0.026, 8, 8]} />
                <meshStandardMaterial color="#fb7185" transparent opacity={0.42} roughness={0.9} />
              </mesh>
            ))}

            {/* Warm Smile */}
            <mesh position={[0, -0.055, 0.165]} rotation={[0.15, 0, Math.PI]}>
              <torusGeometry args={[0.035, 0.008, 6, 12, Math.PI]} />
              <meshStandardMaterial color="#9f1239" roughness={0.5} />
            </mesh>

            {/* Sunglasses Accessory */}
            {avatar.accessory === 'sunglasses' && (
              <group position={[0, 0.025, 0.175]}>
                <mesh position={[-0.065, 0, 0]}>
                  <boxGeometry args={[0.085, 0.045, 0.02]} />
                  <meshPhysicalMaterial color="#09090b" roughness={0.05} metalness={0.8} clearcoat={1} />
                </mesh>
                <mesh position={[0.065, 0, 0]}>
                  <boxGeometry args={[0.085, 0.045, 0.02]} />
                  <meshPhysicalMaterial color="#09090b" roughness={0.05} metalness={0.8} clearcoat={1} />
                </mesh>
                <mesh position={[0, 0.01, 0]}>
                  <boxGeometry args={[0.05, 0.012, 0.018]} />
                  <meshStandardMaterial color="#fbbf24" metalness={0.9} roughness={0.2} />
                </mesh>
              </group>
            )}

            {/* Hair Styles */}
            {!isFemale ? (
              <group>
                {/* Male hair base cap */}
                <mesh position={[0, 0.05, -0.02]} castShadow>
                  <sphereGeometry args={[0.194, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
                  <meshStandardMaterial color={avatar.hairColor} roughness={0.78} />
                </mesh>
                {avatar.hairStyle === 1 && (
                  <mesh position={[0.03, 0.17, 0.08]} rotation={[-0.35, 0.2, 0.2]}>
                    <boxGeometry args={[0.18, 0.08, 0.16]} />
                    <meshStandardMaterial color={avatar.hairColor} roughness={0.75} />
                  </mesh>
                )}
                {avatar.hairStyle === 2 && (
                  <group position={[0, 0.16, 0]}>
                    {[-0.08, 0, 0.08].map((hx, i) => (
                      <mesh key={i} position={[hx, 0.03, 0.05]}>
                        <sphereGeometry args={[0.075, 10, 10]} />
                        <meshStandardMaterial color={avatar.hairColor} roughness={0.82} />
                      </mesh>
                    ))}
                  </group>
                )}
                {avatar.hairStyle === 3 && (
                  <mesh position={[0, 0.14, 0.04]} rotation={[-0.2, 0, 0]}>
                    <cylinderGeometry args={[0.17, 0.18, 0.1, 14]} />
                    <meshStandardMaterial color={avatar.hairColor} roughness={0.78} />
                  </mesh>
                )}
              </group>
            ) : (
              <group>
                {/* Female hair base cap */}
                <mesh position={[0, 0.04, -0.02]} castShadow>
                  <sphereGeometry args={[0.196, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
                  <meshStandardMaterial color={avatar.hairColor} roughness={0.72} />
                </mesh>
                {avatar.hairStyle === 0 && (
                  /* Long flowing back hair */
                  <mesh position={[0, -0.14, -0.13]} castShadow>
                    <capsuleGeometry args={[0.14, 0.34, 8, 12]} />
                    <meshStandardMaterial color={avatar.hairColor} roughness={0.72} />
                  </mesh>
                )}
                {avatar.hairStyle === 1 && (
                  /* Romantic bob */
                  <mesh position={[0, -0.04, -0.06]} castShadow>
                    <cylinderGeometry args={[0.18, 0.21, 0.24, 16]} />
                    <meshStandardMaterial color={avatar.hairColor} roughness={0.72} />
                  </mesh>
                )}
                {avatar.hairStyle === 2 && (
                  /* Twin braids */
                  <group>
                    {[-0.16, 0.16].map((bx, i) => (
                      <mesh key={i} position={[bx, -0.16, -0.04]} castShadow>
                        <capsuleGeometry args={[0.045, 0.32, 6, 10]} />
                        <meshStandardMaterial color={avatar.hairColor} roughness={0.75} />
                      </mesh>
                    ))}
                  </group>
                )}
                {avatar.hairStyle === 3 && (
                  /* High ponytail */
                  <group position={[0, 0.16, -0.14]} rotation={[-0.6, 0, 0]}>
                    <mesh castShadow>
                      <capsuleGeometry args={[0.065, 0.28, 6, 10]} />
                      <meshStandardMaterial color={avatar.hairColor} roughness={0.72} />
                    </mesh>
                  </group>
                )}
              </group>
            )}

            {/* Uzbek Embroidered Doppi Cap */}
            {avatar.accessory === 'doppi' && (
              <group position={[0, 0.175, 0]}>
                <mesh castShadow>
                  <boxGeometry args={[0.25, 0.08, 0.25]} />
                  <meshStandardMaterial color="#0f172a" roughness={0.65} />
                </mesh>
                <mesh position={[0, 0.042, 0]}>
                  <boxGeometry args={[0.19, 0.015, 0.19]} />
                  <meshStandardMaterial color="#f8fafc" roughness={0.5} />
                </mesh>
              </group>
            )}

            {/* Romantic Flower Crown */}
            {avatar.accessory === 'flower_crown' && (
              <group position={[0, 0.14, 0]} rotation={[0.15, 0, 0]}>
                {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
                  const a = (i / 8) * Math.PI * 2;
                  return (
                    <mesh key={i} position={[Math.cos(a) * 0.185, 0, Math.sin(a) * 0.185]}>
                      <sphereGeometry args={[0.036, 8, 8]} />
                      <meshStandardMaterial
                        color={i % 2 === 0 ? '#f43f5e' : '#fbbf24'}
                        roughness={0.5}
                      />
                    </mesh>
                  );
                })}
              </group>
            )}
          </group>

          {/* Left Arm */}
          <group ref={leftArmRef} position={[-shoulderWidth, 0.44, 0]}>
            <mesh position={[0, -0.19, 0]} castShadow>
              <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
              <meshStandardMaterial
                color={isTraditional ? '#ffffff' : avatar.outfitColor}
                map={outfitMap}
                roughness={0.7}
              />
            </mesh>
            <mesh position={[0, -0.4, 0]}>
              <sphereGeometry args={[0.052, 10, 10]} />
              <meshStandardMaterial color={avatar.skinTone} roughness={0.6} />
            </mesh>
          </group>

          {/* Right Arm + Optional Bouquet */}
          <group ref={rightArmRef} position={[shoulderWidth, 0.44, 0]}>
            <mesh position={[0, -0.19, 0]} castShadow>
              <capsuleGeometry args={[0.055, 0.34, 6, 10]} />
              <meshStandardMaterial
                color={isTraditional ? '#ffffff' : avatar.outfitColor}
                map={outfitMap}
                roughness={0.7}
              />
            </mesh>
            <mesh position={[0, -0.4, 0]}>
              <sphereGeometry args={[0.052, 10, 10]} />
              <meshStandardMaterial color={avatar.skinTone} roughness={0.6} />
            </mesh>
            {avatar.accessory === 'bouquet' && (
              <group position={[0, -0.42, 0.1]} rotation={[0.5, 0, 0]}>
                <mesh position={[0, -0.08, 0]}>
                  <coneGeometry args={[0.07, 0.18, 8]} />
                  <meshStandardMaterial color="#15803d" roughness={0.8} />
                </mesh>
                {[-0.04, 0, 0.04].map((rx, i) => (
                  <mesh key={i} position={[rx, 0.04, (i - 1) * 0.02]}>
                    <sphereGeometry args={[0.045, 8, 8]} />
                    <meshStandardMaterial color="#e11d48" roughness={0.55} />
                  </mesh>
                ))}
              </group>
            )}
          </group>
        </group>
      </group>
    </group>
  );
};
