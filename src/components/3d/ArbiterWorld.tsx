"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import type { SceneQuality } from "./useSceneQuality";

const STATION_ANGLES = [
  Math.PI * 0.25,
  Math.PI * 0.75,
  Math.PI * 1.25,
  Math.PI * 1.75,
];

function JudgingArena({
  quality,
  progress,
  activeStage = -1,
}: {
  quality: SceneQuality;
  progress: number;
  activeStage?: number;
}) {
  const arenaRef = useRef<THREE.Group>(null);
  const astrolabeA = useRef<THREE.Mesh>(null);
  const astrolabeB = useRef<THREE.Mesh>(null);
  const motesRef = useRef<THREE.InstancedMesh>(null);
  const { camera } = useThree();

  const stoneMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#1c1518", metalness: 0.35, roughness: 0.65 }),
    [],
  );
  const wineMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#6e2b2e",
        metalness: 0.65,
        roughness: 0.32,
        emissive: "#3b1316",
        emissiveIntensity: 0.45,
      }),
    [],
  );
  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c9a15a",
        metalness: 0.94,
        roughness: 0.18,
        emissive: "#4d3510",
        emissiveIntensity: 0.2,
      }),
    [],
  );

  const moteCount = quality.tier === "desktop" ? 24 : quality.tier === "tablet" ? 14 : 8;
  const dummy = useMemo(() => new THREE.Object3D(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const p = activeStage >= 0 ? activeStage / 3 : Math.min(1, Math.max(0, progress));

    // Orbit around the judging arena as visitor scrolls
    const orbitAngle = -0.35 + p * 0.85;
    const radius = quality.tier === "mobile" ? 8.8 : 7.2;
    const targetX = Math.sin(orbitAngle) * radius;
    const targetZ = Math.cos(orbitAngle) * radius;
    const targetY = 2.6 - p * 0.8;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.05);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);
    camera.lookAt(0, 0.25, 0);

    if (!quality.reducedMotion) {
      if (astrolabeA.current) astrolabeA.current.rotation.y = t * 0.22;
      if (astrolabeB.current) astrolabeB.current.rotation.x = t * 0.18;
      if (arenaRef.current) arenaRef.current.rotation.y = Math.sin(t * 0.15) * 0.06;
    }

    if (motesRef.current) {
      for (let i = 0; i < moteCount; i++) {
        const station = STATION_ANGLES[i % STATION_ANGLES.length];
        const phase = (i / moteCount + (quality.reducedMotion ? 0.3 : t * 0.16)) % 1;
        const r = THREE.MathUtils.lerp(2.7, 0.25, phase);
        const y = 0.2 + Math.sin(phase * Math.PI) * 0.85;
        dummy.position.set(Math.cos(station) * r, y, Math.sin(station) * r);
        dummy.scale.setScalar(0.055 * (1 - phase * 0.35));
        dummy.updateMatrix();
        motesRef.current.setMatrixAt(i, dummy.matrix);
      }
      motesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={0.38} color="#26181c" />
      <directionalLight position={[-4, 6, 4]} intensity={2.2} color="#f3dfbc" />
      <pointLight position={[0, 2.2, 0]} intensity={3.8} color="#c9a15a" distance={10} />
      <pointLight position={[2.8, 0.8, 2.5]} intensity={2.6} color="#b4545a" distance={9} />

      <group ref={arenaRef} position={[0, -0.35, 0]}>
        {/* Architectural Rotunda Plinth */}
        <mesh position={[0, -0.25, 0]} material={stoneMat}>
          <cylinderGeometry args={[3.35, 3.6, 0.24, 48]} />
        </mesh>
        <mesh position={[0, -0.05, 0]} material={wineMat}>
          <cylinderGeometry args={[2.3, 2.5, 0.18, 48]} />
        </mesh>
        <mesh position={[0, 0.12, 0]} material={goldMat}>
          <torusGeometry args={[2.32, 0.022, 10, 64]} />
        </mesh>

        {/* Central Evaluation Monolith & Judges' Decision Dais */}
        <mesh position={[0, 0.55, 0]} material={stoneMat}>
          <cylinderGeometry args={[0.55, 0.72, 0.9, 8]} />
        </mesh>
        <mesh position={[0, 1.35, 0]} material={goldMat}>
          <octahedronGeometry args={[0.34, 0]} />
        </mesh>

        {/* Astrolabe Evaluation Rings */}
        <mesh ref={astrolabeA} position={[0, 1.35, 0]} rotation={[Math.PI / 3, 0, 0]} material={goldMat}>
          <torusGeometry args={[1.05, 0.02, 10, 64]} />
        </mesh>
        <mesh ref={astrolabeB} position={[0, 1.35, 0]} rotation={[0, Math.PI / 4, Math.PI / 5]} material={wineMat}>
          <torusGeometry args={[1.38, 0.025, 10, 64]} />
        </mesh>

        {/* 4 Submission Stations & Evidence Pathways */}
        {STATION_ANGLES.map((angle, idx) => {
          const x = Math.cos(angle) * 2.7;
          const z = Math.sin(angle) * 2.7;
          return (
            <group key={idx}>
              <group position={[x, 0.22, z]}>
                <mesh material={stoneMat}>
                  <boxGeometry args={[0.48, 0.65, 0.48]} />
                </mesh>
                <mesh position={[0, 0.42, 0]} material={goldMat}>
                  <boxGeometry args={[0.34, 0.05, 0.34]} />
                </mesh>
              </group>
              {/* Radial Evidence Conduit */}
              <mesh
                position={[x * 0.5, 0.06, z * 0.5]}
                rotation={[0, -angle, 0]}
                material={goldMat}
              >
                <boxGeometry args={[2.2, 0.018, 0.035]} />
              </mesh>
            </group>
          );
        })}

        {/* Evidence Packets Converging to Judges' Dais */}
        <instancedMesh ref={motesRef} args={[undefined, undefined, moteCount]}>
          <octahedronGeometry args={[1, 0]} />
          <meshStandardMaterial color="#e2c78f" emissive="#c9a15a" emissiveIntensity={1.4} />
        </instancedMesh>
      </group>
    </>
  );
}

export function ArbiterWorldScene({
  progress = 0,
  activeStage = -1,
}: {
  progress?: number;
  activeStage?: number;
}) {
  return (
    <SceneCanvas
      className="world-3d-canvas"
      cameraPosition={[-2.2, 2.5, 7.0]}
      fov={38}
      fallback={<div className="world-3d-fallback world-3d-fallback--wine" aria-hidden="true" />}
    >
      {(quality) => <JudgingArena quality={quality} progress={progress} activeStage={activeStage} />}
    </SceneCanvas>
  );
}
