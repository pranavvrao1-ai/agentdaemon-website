"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import type { SceneQuality } from "./useSceneQuality";

function DaemonInfrastructure({
  quality,
  progress,
  activeStage = -1,
}: {
  quality: SceneQuality;
  progress: number;
  activeStage?: number;
}) {
  const engineRef = useRef<THREE.Group>(null);
  const faultBeaconRef = useRef<THREE.Mesh>(null);
  const verifyRingRef = useRef<THREE.Mesh>(null);
  const packetsRef = useRef<THREE.InstancedMesh>(null);
  const { camera } = useThree();

  const conduitCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(-4.2, 0.2, 0),
        new THREE.Vector3(-2.4, 0.45, 0.4),
        new THREE.Vector3(-0.4, 0.1, 0.2),
        new THREE.Vector3(1.5, -0.2, 0.5),
        new THREE.Vector3(3.1, 0.25, 0.15),
        new THREE.Vector3(4.5, 0.35, -0.2),
      ]),
    [],
  );

  const conduitGeo = useMemo(() => new THREE.TubeGeometry(conduitCurve, 64, 0.035, 10, false), [conduitCurve]);

  const darkSteel = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#15111a", metalness: 0.9, roughness: 0.28 }),
    [],
  );
  const crimsonGlow = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d9252f",
        emissive: "#d9252f",
        emissiveIntensity: 1.5,
        roughness: 0.2,
      }),
    [],
  );
  const goldMetal = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#c9a15a", metalness: 0.92, roughness: 0.22 }),
    [],
  );
  const sandboxGlass = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#22141b",
        metalness: 0.3,
        roughness: 0.15,
        transparent: true,
        opacity: 0.65,
      }),
    [],
  );

  const packetCount = quality.tier === "desktop" ? 18 : quality.tier === "tablet" ? 10 : 6;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pointVec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const stageNorm = activeStage >= 0 ? activeStage / 6 : Math.min(1, Math.max(0, progress));

    // Smooth camera sweep across the 7-stage engineering pipeline
    const targetX = -1.6 + stageNorm * 3.2;
    const targetY = 1.2 - stageNorm * 0.4;
    const targetZ = quality.tier === "mobile" ? 9.5 : 7.6;
    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetX, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetY, 0.05);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetZ, 0.05);
    camera.lookAt(targetX * 0.35, 0, 0);

    if (!quality.reducedMotion) {
      if (engineRef.current) {
        engineRef.current.rotation.z = t * 0.35;
        engineRef.current.rotation.y = Math.sin(t * 0.4) * 0.25;
      }
      if (faultBeaconRef.current) {
        const pulse = 0.85 + Math.sin(t * 3.5) * 0.25;
        faultBeaconRef.current.scale.setScalar(pulse);
      }
      if (verifyRingRef.current) {
        verifyRingRef.current.rotation.x = t * 0.5;
      }
    }

    if (packetsRef.current) {
      for (let i = 0; i < packetCount; i++) {
        const offset = (i / packetCount + (quality.reducedMotion ? 0 : t * 0.14)) % 1;
        conduitCurve.getPointAt(offset, pointVec);
        dummy.position.copy(pointVec);
        dummy.scale.setScalar(offset > 0.72 ? 0.065 : 0.05);
        dummy.updateMatrix();
        packetsRef.current.setMatrixAt(i, dummy.matrix);
      }
      packetsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={0.3} color="#1a1218" />
      <directionalLight position={[3, 6, 5]} intensity={1.8} color="#f5e1b8" />
      <pointLight position={[-0.4, 0.5, 2.5]} intensity={5} color="#d9252f" distance={10} />
      <pointLight position={[3.2, 0.8, 2.2]} intensity={3} color="#c9a15a" distance={9} />

      {/* Main Processing Conduit */}
      <mesh geometry={conduitGeo} material={darkSteel} />

      {/* Stage 1: Repository Module (Left) */}
      <group position={[-4.2, 0.2, 0]}>
        <mesh material={darkSteel}>
          <boxGeometry args={[0.9, 1.35, 0.9]} />
        </mesh>
        <mesh position={[0, 0.2, 0.47]} material={goldMetal}>
          <boxGeometry args={[0.56, 0.08, 0.04]} />
        </mesh>
        <mesh position={[0, -0.1, 0.47]} material={crimsonGlow}>
          <boxGeometry args={[0.4, 0.06, 0.04]} />
        </mesh>
      </group>

      {/* Stage 2-4: Central Execution Engine & Error Signal */}
      <group ref={engineRef} position={[-0.4, 0.1, 0.2]}>
        <mesh material={darkSteel}>
          <cylinderGeometry args={[0.95, 0.95, 0.36, 24]} />
        </mesh>
        <mesh material={crimsonGlow} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[1.18, 0.03, 12, 48]} />
        </mesh>
        <mesh material={goldMetal} rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[1.42, 0.018, 10, 48]} />
        </mesh>
      </group>

      {/* Failure / Diagnostic Signal Node */}
      <mesh ref={faultBeaconRef} position={[-1.4, 0.65, 0.4]} material={crimsonGlow}>
        <octahedronGeometry args={[0.18, 0]} />
      </mesh>

      {/* Stage 5: Isolated Sandbox Pods */}
      {[-0.2, 0.85, 1.9].map((x, idx) => (
        <group key={idx} position={[x, -0.75 + idx * 0.15, 0.55]}>
          <mesh material={sandboxGlass}>
            <boxGeometry args={[0.56, 0.72, 0.56]} />
          </mesh>
          <mesh position={[0, -0.4, 0]} material={darkSteel}>
            <boxGeometry args={[0.64, 0.08, 0.64]} />
          </mesh>
        </group>
      ))}

      {/* Stage 6: Verification Gate */}
      <group position={[3.1, 0.25, 0.15]}>
        <mesh ref={verifyRingRef} material={goldMetal}>
          <torusGeometry args={[0.72, 0.032, 12, 48]} />
        </mesh>
        <mesh material={darkSteel}>
          <octahedronGeometry args={[0.28, 0]} />
        </mesh>
      </group>

      {/* Stage 7: GitHub Delivery Monolith (Right) */}
      <group position={[4.5, 0.35, -0.2]}>
        <mesh material={darkSteel}>
          <cylinderGeometry args={[0.45, 0.55, 1.4, 8]} />
        </mesh>
        <mesh position={[0, 0.78, 0]} material={goldMetal}>
          <torusGeometry args={[0.38, 0.025, 10, 32]} />
        </mesh>
      </group>

      {/* Instanced Code / Fix Packets */}
      <instancedMesh ref={packetsRef} args={[undefined, undefined, packetCount]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#ff7d6e" emissive="#d9252f" emissiveIntensity={1.6} />
      </instancedMesh>
    </>
  );
}

export function DaemonWorldScene({
  progress = 0,
  activeStage = -1,
}: {
  progress?: number;
  activeStage?: number;
}) {
  return (
    <SceneCanvas
      className="world-3d-canvas"
      cameraPosition={[-1.2, 1.1, 7.6]}
      fov={38}
      fallback={<div className="world-3d-fallback world-3d-fallback--crimson" aria-hidden="true" />}
    >
      {(quality) => <DaemonInfrastructure quality={quality} progress={progress} activeStage={activeStage} />}
    </SceneCanvas>
  );
}
