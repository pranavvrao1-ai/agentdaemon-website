"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import type { SceneQuality } from "./useSceneQuality";

function ArchitecturalAperture({ quality }: { quality: SceneQuality }) {
  const ringRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  const obsidianMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#120f17", metalness: 0.85, roughness: 0.28 }),
    [],
  );
  const goldMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#c9a15a", metalness: 0.94, roughness: 0.2 }),
    [],
  );

  useFrame(({ clock }) => {
    if (quality.reducedMotion) return;
    const t = clock.getElapsedTime();
    if (ringRef.current) ringRef.current.rotation.z = t * 0.1;
    if (innerRef.current) innerRef.current.rotation.z = -t * 0.16;
  });

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[2, 4, 5]} intensity={1.8} color="#f5e1b8" />
      <pointLight position={[0, 0, 2]} intensity={2.2} color="#c9a15a" distance={10} />

      {/* Twin Monumental Pillars */}
      <mesh position={[-2.2, 0, -1.2]} material={obsidianMat}>
        <boxGeometry args={[0.55, 4.2, 0.55]} />
      </mesh>
      <mesh position={[2.2, 0, -1.2]} material={obsidianMat}>
        <boxGeometry args={[0.55, 4.2, 0.55]} />
      </mesh>

      {/* Focusing Gold Aperture */}
      <mesh ref={ringRef} position={[0, 0, -0.6]} material={goldMat}>
        <torusGeometry args={[1.65, 0.022, 12, 72]} />
      </mesh>
      <mesh ref={innerRef} position={[0, 0, -0.3]} material={goldMat}>
        <torusGeometry args={[1.15, 0.014, 10, 64]} />
      </mesh>
    </>
  );
}

export function ContactArchScene() {
  return (
    <SceneCanvas
      className="contact-3d-canvas"
      cameraPosition={[0, 0, 5.8]}
      fov={38}
      fallback={<div className="scene-fallback" aria-hidden="true" />}
    >
      {(quality) => <ArchitecturalAperture quality={quality} />}
    </SceneCanvas>
  );
}
