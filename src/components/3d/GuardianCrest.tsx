"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import type { SceneQuality } from "./useSceneQuality";

function createVaneGeometry(length: number, width: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, -width * 0.16);
  shape.lineTo(length * 0.28, width * 0.48);
  shape.lineTo(length * 0.9, width * 0.24);
  shape.lineTo(length, 0);
  shape.lineTo(length * 0.84, -width * 0.28);
  shape.lineTo(length * 0.22, -width * 0.32);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.036,
    bevelEnabled: true,
    bevelThickness: 0.01,
    bevelSize: 0.01,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

const VANE_COUNT = 8;
const NODE_COUNT = 6;

function IntelligenceEngine({
  quality,
  scrollProgress,
}: {
  quality: SceneQuality;
  scrollProgress: number;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const outerGimbalRef = useRef<THREE.Group>(null);
  const midGimbalRef = useRef<THREE.Group>(null);
  const innerGlassRef = useRef<THREE.Mesh>(null);
  const vaneRingRef = useRef<THREE.Group>(null);
  const coreRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const mountProgressRef = useRef(0);
  const { camera } = useThree();

  const vaneGeo = useMemo(() => createVaneGeometry(0.95, 0.22), []);

  const obsidianTitanium = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#676274",
        metalness: 0.88,
        roughness: 0.2,
      }),
    [],
  );

  const brushedSilver = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c7c1d4",
        metalness: 0.92,
        roughness: 0.16,
      }),
    [],
  );

  const champagneGold = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d4af6a",
        metalness: 0.94,
        roughness: 0.15,
        emissive: "#6b4b16",
        emissiveIntensity: 0.42,
      }),
    [],
  );

  const crimsonReactor = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#ff2e3b",
        metalness: 0.25,
        roughness: 0.14,
        emissive: "#d9252f",
        emissiveIntensity: 2.5,
      }),
    [],
  );

  const coreCageGlass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#3a3448",
        metalness: 0.35,
        roughness: 0.14,
        clearcoat: 1,
        clearcoatRoughness: 0.08,
        transparent: true,
        opacity: 0.38,
      }),
    [],
  );

  const opticalGlass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#211c2c",
        metalness: 0.18,
        roughness: 0.08,
        clearcoat: 1,
        clearcoatRoughness: 0.06,
        ior: 1.48,
        reflectivity: 0.92,
        transparent: true,
        opacity: 0.62,
      }),
    [],
  );

  const wireLatticeMat = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        color: "#c9a15a",
        wireframe: true,
        transparent: true,
        opacity: 0.28,
      }),
    [],
  );

  const particleSeeds = useMemo(() => {
    const arr: Array<{ r: number; angle: number; y: number; speed: number; scale: number }> = [];
    for (let i = 0; i < quality.particleCount; i++) {
      const t = (i * 1.6180339) % 1;
      arr.push({
        r: 2.35 + ((i * 37) % 100) * 0.042,
        angle: (i / quality.particleCount) * Math.PI * 2,
        y: (t - 0.5) * 4.6,
        speed: 0.07 + ((i * 13) % 10) * 0.011,
        scale: 0.011 + ((i * 7) % 5) * 0.0045,
      });
    }
    return arr;
  }, [quality.particleCount]);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useEffect(() => {
    if (quality.reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [quality.reducedMotion]);

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const scrollOffset = Math.min(1, Math.max(0, scrollProgress));

    if (mountProgressRef.current < 1) {
      mountProgressRef.current = Math.min(1, mountProgressRef.current + delta * 1.45);
    }
    const easeMount = 1 - Math.pow(1 - mountProgressRef.current, 3);

    const targetCamX = quality.tier === "mobile" ? 0 : 1.05 - scrollOffset * 0.85;
    const targetCamY = 0.12 - scrollOffset * 0.5;
    const targetCamZ = (quality.tier === "mobile" ? 8.2 : 6.4) + scrollOffset * 2.1;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.06);
    camera.lookAt(quality.tier === "mobile" ? 0 : 0.42, -0.02, 0);

    if (rootRef.current) {
      const baseScale = (quality.tier === "mobile" ? 0.68 : quality.tier === "tablet" ? 0.86 : 1.02) * (0.86 + 0.14 * easeMount);
      rootRef.current.scale.setScalar(baseScale);

      if (quality.reducedMotion) {
        rootRef.current.rotation.y = -0.24;
        rootRef.current.rotation.x = 0.08;
      } else {
        const targetRotY = -0.24 + Math.sin(t * 0.25) * 0.12 + pointerRef.current.x * 0.16 - scrollOffset * 0.55;
        const targetRotX = 0.08 + Math.cos(t * 0.2) * 0.05 - pointerRef.current.y * 0.11;
        rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.055);
        rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.055);
        rootRef.current.position.y = Math.sin(t * 0.55) * 0.06;
      }
    }

    if (!quality.reducedMotion) {
      if (outerGimbalRef.current) {
        outerGimbalRef.current.rotation.z = t * 0.12;
        outerGimbalRef.current.position.z = -0.18 - scrollOffset * 0.4;
      }
      if (midGimbalRef.current) {
        midGimbalRef.current.rotation.y = t * 0.18;
        midGimbalRef.current.rotation.x = 0.42 + Math.sin(t * 0.25) * 0.1;
      }
      if (innerGlassRef.current) {
        innerGlassRef.current.rotation.z = -t * 0.22;
        innerGlassRef.current.position.z = 0.26 + scrollOffset * 0.35;
      }
      if (vaneRingRef.current) {
        vaneRingRef.current.rotation.z = -t * 0.08 + scrollOffset * 0.35;
      }
      if (coreRef.current) {
        coreRef.current.rotation.y = t * 0.42;
        coreRef.current.rotation.x = t * 0.24;
      }
    }

    if (particlesRef.current) {
      for (let i = 0; i < particleSeeds.length; i++) {
        const s = particleSeeds[i];
        const a = s.angle + (quality.reducedMotion ? 0 : t * s.speed);
        dummy.position.set(
          Math.cos(a) * s.r,
          s.y + (quality.reducedMotion ? 0 : Math.sin(t * 0.48 + i) * 0.14),
          Math.sin(a) * s.r * 0.62 - 0.65,
        );
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        particlesRef.current.setMatrixAt(i, dummy.matrix);
      }
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const crestX = quality.tier === "mobile" ? 0 : 1.38;

  return (
    <>
      <ambientLight intensity={0.48} color="#342b42" />
      <directionalLight position={[4.5, 5.5, 4]} intensity={2.8} color="#f8ebd2" castShadow={quality.tier === "desktop"} />
      <directionalLight position={[-4.5, 2.5, -2.5]} intensity={2.2} color="#c3b9cc" />
      <pointLight position={[-3.5, 1.8, 2.5]} intensity={3.4} color="#c9a15a" distance={14} />
      <pointLight position={[crestX, -0.2, 1.6]} intensity={5.2} color="#d9252f" distance={9} />
      <pointLight position={[0, -3.5, -2]} intensity={1.8} color="#6e2b2e" distance={10} />

      <group ref={rootRef} position={[crestX, 0.04, 0]}>
        {/* Outer Precision Machined Titanium Gimbal */}
        <group ref={outerGimbalRef} position={[0, 0, -0.18]}>
          <mesh material={obsidianTitanium} castShadow receiveShadow>
            <torusGeometry args={[1.82, 0.042, 16, 96]} />
          </mesh>
          <mesh material={brushedSilver}>
            <torusGeometry args={[1.9, 0.01, 10, 96]} />
          </mesh>
          {/* 12 Calibration Lugs */}
          {Array.from({ length: 12 }).map((_, idx) => {
            const angle = (idx / 12) * Math.PI * 2;
            return (
              <mesh
                key={idx}
                position={[Math.cos(angle) * 1.82, Math.sin(angle) * 1.82, 0]}
                rotation={[0, 0, angle]}
                material={idx % 3 === 0 ? champagneGold : brushedSilver}
              >
                <boxGeometry args={[0.11, 0.028, 0.065]} />
              </mesh>
            );
          })}
          {/* 6 Orbiting Computational Nodes + Struts */}
          {Array.from({ length: NODE_COUNT }).map((_, idx) => {
            const angle = (idx / NODE_COUNT) * Math.PI * 2;
            const r = 1.82;
            return (
              <group key={`node-${idx}`} rotation={[0, 0, angle]}>
                <mesh position={[r + 0.16, 0, 0]} material={idx % 2 === 0 ? champagneGold : crimsonReactor}>
                  <octahedronGeometry args={[0.06, 0]} />
                </mesh>
                <mesh position={[r + 0.08, 0, 0]} material={brushedSilver}>
                  <boxGeometry args={[0.14, 0.012, 0.012]} />
                </mesh>
              </group>
            );
          })}
        </group>

        {/* Middle Champagne-Gold Vernier Gimbal */}
        <group ref={midGimbalRef} rotation={[0.42, 0.28, 0]}>
          <mesh material={champagneGold}>
            <torusGeometry args={[1.38, 0.022, 14, 84]} />
          </mesh>
          <mesh material={obsidianTitanium}>
            <torusGeometry args={[1.28, 0.032, 14, 84]} />
          </mesh>
        </group>

        {/* Radial Architectural Aerospace Vanes */}
        <group ref={vaneRingRef}>
          {Array.from({ length: VANE_COUNT }).map((_, idx) => {
            const angle = (idx / VANE_COUNT) * Math.PI * 2;
            return (
              <group key={idx} rotation={[0, 0, angle]}>
                <group position={[0.96, 0, 0.02]} rotation={[0.24, 0.12, 0]}>
                  <mesh geometry={vaneGeo} material={obsidianTitanium} castShadow />
                  <mesh
                    position={[0.04, 0, 0.026]}
                    scale={[0.92, 0.24, 0.4]}
                    geometry={vaneGeo}
                    material={idx % 2 === 0 ? champagneGold : brushedSilver}
                  />
                </group>
              </group>
            );
          })}
        </group>

        {/* Optical Glass Containment Ring */}
        <mesh ref={innerGlassRef} position={[0, 0, 0.26]} material={opticalGlass}>
          <torusGeometry args={[0.94, 0.075, 20, 72]} />
        </mesh>

        {/* Central Polyhedral Intelligence Core */}
        <group ref={coreRef} position={[0, 0, 0.06]}>
          <mesh material={coreCageGlass}>
            <icosahedronGeometry args={[0.52, 0]} />
          </mesh>
          <mesh material={wireLatticeMat} scale={1.16}>
            <icosahedronGeometry args={[0.52, 1]} />
          </mesh>
          <mesh material={crimsonReactor}>
            <octahedronGeometry args={[0.3, 0]} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]} material={champagneGold}>
            <torusGeometry args={[0.62, 0.014, 10, 48]} />
          </mesh>
        </group>
      </group>

      {/* Subtle Orbital Telemetry Field */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, particleSeeds.length]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#c9a15a" emissive="#c9a15a" emissiveIntensity={0.85} roughness={0.25} />
      </instancedMesh>
    </>
  );
}

export function GuardianCrestScene({ scrollProgress = 0 }: { scrollProgress?: number }) {
  return (
    <SceneCanvas
      className="hero-3d-canvas"
      cameraPosition={[1.05, 0.12, 6.4]}
      fov={38}
      fallback={<div className="hero-3d-fallback" aria-hidden="true" />}
    >
      {(quality) => <IntelligenceEngine quality={quality} scrollProgress={scrollProgress} />}
    </SceneCanvas>
  );
}
