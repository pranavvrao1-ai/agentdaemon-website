"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import type { SceneQuality } from "./useSceneQuality";

function PrinciplesInstallation({ quality }: { quality: SceneQuality }) {
  const autoRotorRef = useRef<THREE.Group>(null);
  const evidenceStackRef = useRef<THREE.Group>(null);
  const controlGimbalRef = useRef<THREE.Group>(null);
  const responderOrbRef = useRef<THREE.Group>(null);

  const darkMetal = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#15121b", metalness: 0.9, roughness: 0.25 }),
    [],
  );
  const goldMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#c9a15a", metalness: 0.92, roughness: 0.2 }),
    [],
  );
  const glassMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#2a2335",
        metalness: 0.2,
        roughness: 0.12,
        transparent: true,
        opacity: 0.55,
      }),
    [],
  );
  const crimsonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d9252f",
        emissive: "#d9252f",
        emissiveIntensity: 1.1,
      }),
    [],
  );

  useFrame(({ clock }) => {
    if (quality.reducedMotion) return;
    const t = clock.getElapsedTime();
    if (autoRotorRef.current) {
      autoRotorRef.current.rotation.z = t * 0.45;
    }
    if (evidenceStackRef.current) {
      evidenceStackRef.current.rotation.y = Math.sin(t * 0.35) * 0.35;
    }
    if (controlGimbalRef.current) {
      controlGimbalRef.current.rotation.y = t * 0.28;
      controlGimbalRef.current.rotation.x = Math.sin(t * 0.4) * 0.22;
    }
    if (responderOrbRef.current) {
      responderOrbRef.current.rotation.y = -t * 0.32;
    }
  });

  const spread = quality.tier === "mobile" ? 2.0 : 2.85;

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={2.0} color="#f5e1b8" />
      <pointLight position={[0, 1.5, 2]} intensity={2.4} color="#c9a15a" distance={12} />

      {/* Unified Gold Datum Rail Connecting All Three Structures */}
      <mesh position={[0, -0.9, 0]} material={goldMat}>
        <boxGeometry args={[spread * 2.3, 0.02, 0.03]} />
      </mesh>

      {/* 01 — Automation: Precision Mechanical Rotor */}
      <group position={[-spread, 0, 0]}>
        <group ref={autoRotorRef}>
          <mesh material={darkMetal}>
            <torusGeometry args={[0.72, 0.08, 12, 36]} />
          </mesh>
          <mesh material={goldMat}>
            <torusGeometry args={[0.45, 0.03, 10, 32]} />
          </mesh>
          <mesh material={darkMetal}>
            <boxGeometry args={[1.35, 0.07, 0.07]} />
          </mesh>
          <mesh material={darkMetal} rotation={[0, 0, Math.PI / 2]}>
            <boxGeometry args={[1.35, 0.07, 0.07]} />
          </mesh>
        </group>
      </group>

      {/* 02 — Evidence: Layered Transparent Structure */}
      <group position={[0, 0, 0]} ref={evidenceStackRef}>
        {[-0.28, 0, 0.28].map((z, idx) => (
          <mesh key={idx} position={[0, idx * 0.14 - 0.14, z]} material={glassMat}>
            <boxGeometry args={[1.15, 0.85, 0.04]} />
          </mesh>
        ))}
        <mesh position={[0, 0, 0]} material={goldMat}>
          <octahedronGeometry args={[0.2, 0]} />
        </mesh>
      </group>

      {/* 03 — Human Control: Central Helm Gimbal with Responding Orbiters */}
      <group position={[spread, 0, 0]}>
        <group ref={controlGimbalRef}>
          <mesh material={goldMat}>
            <torusGeometry args={[0.75, 0.035, 12, 48]} />
          </mesh>
          <mesh material={crimsonMat}>
            <octahedronGeometry args={[0.22, 0]} />
          </mesh>
        </group>
        <group ref={responderOrbRef}>
          {[0, Math.PI * 0.66, Math.PI * 1.33].map((a, idx) => (
            <mesh key={idx} position={[Math.cos(a) * 1.0, 0, Math.sin(a) * 1.0]} material={darkMetal}>
              <boxGeometry args={[0.16, 0.16, 0.16]} />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}

export function PrinciplesWorldScene() {
  return (
    <SceneCanvas
      className="principles-3d-canvas"
      cameraPosition={[0, 0.6, 7.2]}
      fov={38}
      fallback={<div className="world-3d-fallback" aria-hidden="true" />}
    >
      {(quality) => <PrinciplesInstallation quality={quality} />}
    </SceneCanvas>
  );
}
