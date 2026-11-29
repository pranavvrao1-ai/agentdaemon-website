"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import type { SceneQuality } from "./useSceneQuality";

function AstrolabeBackdrop({ quality }: { quality: SceneQuality }) {
  const groupRef = useRef<THREE.Group>(null);
  const goldMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#c9a15a", metalness: 0.92, roughness: 0.22 }),
    [],
  );
  const darkMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#191422", metalness: 0.88, roughness: 0.28 }),
    [],
  );

  useFrame(({ clock }) => {
    if (quality.reducedMotion || !groupRef.current) return;
    const t = clock.getElapsedTime();
    groupRef.current.rotation.y = t * 0.12;
    groupRef.current.rotation.x = Math.sin(t * 0.15) * 0.12;
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 4, 4]} intensity={2.0} color="#f5e1b8" />
      <group ref={groupRef} position={[1.4, 0, -0.8]}>
        <mesh material={goldMat} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[1.6, 0.018, 12, 72]} />
        </mesh>
        <mesh material={darkMat} rotation={[-Math.PI / 4, 0.5, 0]}>
          <torusGeometry args={[1.25, 0.03, 12, 64]} />
        </mesh>
        <mesh material={goldMat}>
          <octahedronGeometry args={[0.25, 0]} />
        </mesh>
      </group>
    </>
  );
}

export function AboutSculptureScene() {
  return (
    <SceneCanvas
      className="about-3d-canvas"
      cameraPosition={[0, 0, 5.5]}
      fov={38}
      fallback={<div className="scene-fallback" aria-hidden="true" />}
    >
      {(quality) => <AstrolabeBackdrop quality={quality} />}
    </SceneCanvas>
  );
}
