"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import type { SceneQuality } from "./useSceneQuality";

function createWingBladeGeometry(length: number, width: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.lineTo(length * 0.25, width * 0.55);
  shape.lineTo(length * 0.88, width * 0.34);
  shape.lineTo(length, 0);
  shape.lineTo(length * 0.82, -width * 0.28);
  shape.lineTo(length * 0.2, -width * 0.24);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.045,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  geo.center();
  return geo;
}

function createShieldGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.92);
  shape.lineTo(0.62, 0.45);
  shape.lineTo(0.46, -0.52);
  shape.lineTo(0, -0.98);
  shape.lineTo(-0.46, -0.52);
  shape.lineTo(-0.62, 0.45);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.16,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

const WING_SPECS = [
  { length: 2.35, width: 0.34, y: 0.42, x: 1.18, rotZ: 0.34, z: -0.06 },
  { length: 2.15, width: 0.31, y: 0.16, x: 1.12, rotZ: 0.18, z: -0.02 },
  { length: 1.88, width: 0.27, y: -0.1, x: 1.02, rotZ: 0.02, z: 0.02 },
  { length: 1.54, width: 0.23, y: -0.34, x: 0.88, rotZ: -0.14, z: 0.06 },
  { length: 1.16, width: 0.19, y: -0.56, x: 0.72, rotZ: -0.32, z: 0.09 },
];

function CrestAssembly({
  quality,
  scrollProgress,
}: {
  quality: SceneQuality;
  scrollProgress: number;
}) {
  const rootRef = useRef<THREE.Group>(null);
  const outerRingRef = useRef<THREE.Mesh>(null);
  const innerRingRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.InstancedMesh>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const { camera } = useThree();

  const shieldGeo = useMemo(() => createShieldGeometry(), []);
  const wingGeos = useMemo(
    () => WING_SPECS.map((w) => createWingBladeGeometry(w.length, w.width)),
    [],
  );

  const obsidianMetal = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#14101a",
        metalness: 0.88,
        roughness: 0.26,
      }),
    [],
  );

  const brushedGunmetal = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#1e1926",
        metalness: 0.92,
        roughness: 0.22,
      }),
    [],
  );

  const goldTrim = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c9a15a",
        metalness: 0.94,
        roughness: 0.18,
        emissive: "#5c4218",
        emissiveIntensity: 0.25,
      }),
    [],
  );

  const crimsonCore = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d9252f",
        metalness: 0.4,
        roughness: 0.2,
        emissive: "#d9252f",
        emissiveIntensity: 1.4,
      }),
    [],
  );

  const titaniumGlass = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#1b1824",
        metalness: 0.25,
        roughness: 0.12,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
        transparent: true,
        opacity: 0.58,
      }),
    [],
  );

  const particleSeeds = useMemo(() => {
    const arr: Array<{ r: number; angle: number; y: number; speed: number; scale: number }> = [];
    for (let i = 0; i < quality.particleCount; i++) {
      const t = (i * 1.6180339) % 1;
      arr.push({
        r: 2.2 + ((i * 37) % 100) * 0.038,
        angle: (i / quality.particleCount) * Math.PI * 2,
        y: (t - 0.5) * 4.4,
        speed: 0.08 + ((i * 13) % 10) * 0.012,
        scale: 0.012 + ((i * 7) % 5) * 0.005,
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

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const scrollOffset = Math.min(1, Math.max(0, scrollProgress));

    // Gentle camera choreography on scroll
    const targetCamX = quality.tier === "mobile" ? 0 : 1.15 - scrollOffset * 0.9;
    const targetCamY = 0.15 - scrollOffset * 0.55;
    const targetCamZ = (quality.tier === "mobile" ? 8.2 : 6.6) + scrollOffset * 2.1;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, targetCamX, 0.06);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, targetCamY, 0.06);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, targetCamZ, 0.06);
    camera.lookAt(quality.tier === "mobile" ? 0 : 0.45, -0.05, 0);

    if (rootRef.current) {
      if (quality.reducedMotion) {
        rootRef.current.rotation.y = -0.22;
        rootRef.current.rotation.x = 0.06;
      } else {
        const targetRotY = -0.22 + Math.sin(t * 0.28) * 0.12 + pointerRef.current.x * 0.12 - scrollOffset * 0.45;
        const targetRotX = 0.06 + Math.cos(t * 0.22) * 0.04 - pointerRef.current.y * 0.08;
        rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, 0.05);
        rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, 0.05);
        rootRef.current.position.y = Math.sin(t * 0.6) * 0.07;
      }
    }

    if (!quality.reducedMotion) {
      if (outerRingRef.current) outerRingRef.current.rotation.z = t * 0.14;
      if (innerRingRef.current) innerRingRef.current.rotation.z = -t * 0.24;
      if (coreRef.current) {
        coreRef.current.rotation.y = t * 0.45;
        coreRef.current.rotation.x = t * 0.25;
      }
    }

    if (particlesRef.current) {
      for (let i = 0; i < particleSeeds.length; i++) {
        const s = particleSeeds[i];
        const a = s.angle + (quality.reducedMotion ? 0 : t * s.speed);
        dummy.position.set(
          Math.cos(a) * s.r,
          s.y + (quality.reducedMotion ? 0 : Math.sin(t * 0.5 + i) * 0.14),
          Math.sin(a) * s.r * 0.65 - 0.6,
        );
        dummy.scale.setScalar(s.scale);
        dummy.updateMatrix();
        particlesRef.current.setMatrixAt(i, dummy.matrix);
      }
      particlesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const crestX = quality.tier === "mobile" ? 0 : 1.35;
  const crestScale = quality.tier === "mobile" ? 0.68 : quality.tier === "tablet" ? 0.85 : 1;

  return (
    <>
      <ambientLight intensity={0.35} color="#241c2e" />
      <directionalLight position={[4, 5, 4]} intensity={2.4} color="#f5e1b8" castShadow={quality.tier === "desktop"} />
      <pointLight position={[-3.5, 1.5, 2.5]} intensity={3.2} color="#c9a15a" distance={12} />
      <pointLight position={[crestX, -0.4, 1.4]} intensity={4.2} color="#d9252f" distance={8} />
      <pointLight position={[0, -3.5, -2]} intensity={1.8} color="#6e2b2e" distance={10} />

      <group ref={rootRef} position={[crestX, 0.05, 0]} scale={crestScale}>
        {/* Central Geometric Guardian Shield */}
        <mesh geometry={shieldGeo} material={obsidianMetal} castShadow receiveShadow />

        {/* Gold Shield Bezel Frame */}
        <mesh position={[0, 0, 0.09]} scale={[1.04, 1.04, 0.3]} geometry={shieldGeo} material={goldTrim} />

        {/* Recessed Crimson Reactor Core */}
        <mesh ref={coreRef} position={[0, 0.06, 0.2]}>
          <octahedronGeometry args={[0.24, 0]} />
          <primitive object={crimsonCore} attach="material" />
        </mesh>

        {/* Precision Orbital Telemetry Rings */}
        <mesh ref={outerRingRef} position={[0, 0.04, -0.14]} material={goldTrim}>
          <torusGeometry args={[1.48, 0.018, 12, 72]} />
        </mesh>
        <mesh ref={innerRingRef} position={[0, 0.04, 0.14]} material={goldTrim}>
          <torusGeometry args={[0.88, 0.014, 12, 56]} />
        </mesh>

        {/* Layered Titanium-Glass Containment Lens & Computational Nodes */}
        <mesh position={[0, 0.04, 0.28]} material={titaniumGlass}>
          <torusGeometry args={[1.18, 0.045, 16, 64]} />
        </mesh>
        {[0, Math.PI / 3, (2 * Math.PI) / 3, Math.PI, (4 * Math.PI) / 3, (5 * Math.PI) / 3].map(
          (angle, idx) => (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 1.48, Math.sin(angle) * 1.48 + 0.04, -0.14]}
              material={idx % 2 === 0 ? goldTrim : crimsonCore}
            >
              <octahedronGeometry args={[0.055, 0]} />
            </mesh>
          ),
        )}

        {/* Sculptural Metallic Wings (Right & Left) */}
        {WING_SPECS.map((w, idx) => (
          <group key={idx}>
            <group position={[w.x, w.y, w.z]} rotation={[0.08, -0.18, w.rotZ]}>
              <mesh geometry={wingGeos[idx]} material={brushedGunmetal} castShadow />
              <mesh position={[0, 0.02, 0.032]} scale={[0.98, 0.22, 0.4]} geometry={wingGeos[idx]} material={goldTrim} />
            </group>
            <group position={[-w.x, w.y, w.z]} rotation={[0.08, Math.PI + 0.18, w.rotZ]}>
              <mesh geometry={wingGeos[idx]} material={brushedGunmetal} castShadow />
              <mesh position={[0, 0.02, 0.032]} scale={[0.98, 0.22, 0.4]} geometry={wingGeos[idx]} material={goldTrim} />
            </group>
          </group>
        ))}
      </group>

      {/* Subtle Orbital Atmosphere Particles */}
      <instancedMesh ref={particlesRef} args={[undefined, undefined, particleSeeds.length]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#c9a15a" emissive="#c9a15a" emissiveIntensity={0.8} roughness={0.3} />
      </instancedMesh>
    </>
  );
}

export function GuardianCrestScene({ scrollProgress = 0 }: { scrollProgress?: number }) {
  return (
    <SceneCanvas
      className="hero-3d-canvas"
      cameraPosition={[1.15, 0.15, 6.6]}
      fov={38}
      fallback={<div className="hero-3d-fallback" aria-hidden="true" />}
    >
      {(quality) => <CrestAssembly quality={quality} scrollProgress={scrollProgress} />}
    </SceneCanvas>
  );
}
