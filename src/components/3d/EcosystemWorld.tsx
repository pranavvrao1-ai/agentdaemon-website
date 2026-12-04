"use client";

import { useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SceneCanvas } from "./SceneCanvas";
import type { SceneQuality } from "./useSceneQuality";

export type EcosystemNodeKey = "agentdaemon" | "arbiter" | "incident-agent" | "gatehub";

const NODE_POSITIONS: Record<EcosystemNodeKey, [number, number, number]> = {
  agentdaemon: [0, 1.45, -0.3],
  arbiter: [-2.65, -0.65, 0.35],
  "incident-agent": [2.65, -0.65, 0.35],
  gatehub: [0, -1.9, 0.35],
};

function EcosystemAssembly({
  quality,
  activeNode,
  activeStage,
}: {
  quality: SceneQuality;
  activeNode: EcosystemNodeKey | null;
  activeStage: number;
}) {
  const coreRef = useRef<THREE.Group>(null);
  const pulsesRef = useRef<THREE.InstancedMesh>(null);
  const { camera } = useThree();

  const titaniumMat = useMemo(
    () => new THREE.MeshStandardMaterial({ color: "#565163", metalness: 0.88, roughness: 0.22 }),
    [],
  );
  const goldMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#c9a15a",
        metalness: 0.95,
        roughness: 0.18,
        emissive: "#6b4b16",
        emissiveIntensity: 0.35,
      }),
    [],
  );
  const crimsonMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#d9252f",
        metalness: 0.65,
        roughness: 0.25,
        emissive: "#d9252f",
        emissiveIntensity: 1.1,
      }),
    [],
  );
  const wineMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#b4545a",
        metalness: 0.72,
        roughness: 0.25,
        emissive: "#6e2b2e",
        emissiveIntensity: 0.95,
      }),
    [],
  );
  const gatehubMat = useMemo(
    () => new THREE.MeshStandardMaterial({
      color: "#8d4b32",
      metalness: 0.8,
      roughness: 0.24,
      emissive: "#5e291c",
      emissiveIntensity: 0.8,
    }),
    [],
  );

  const curves = useMemo(() => {
    const center = new THREE.Vector3(0, 0, 0);
    return (Object.keys(NODE_POSITIONS) as EcosystemNodeKey[]).map((key) => {
      const target = new THREE.Vector3(...NODE_POSITIONS[key]);
      const mid = center.clone().lerp(target, 0.5).add(new THREE.Vector3(0, 0.35, 0.3));
      return new THREE.CatmullRomCurve3([center, mid, target]);
    });
  }, []);

  const tubeGeos = useMemo(
    () => curves.map((c) => new THREE.TubeGeometry(c, 36, 0.022, 8, false)),
    [curves],
  );

  const pulseCount = quality.tier === "desktop" ? 15 : 9;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const vec = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const targetNodePos = activeNode ? NODE_POSITIONS[activeNode] : [0, 0.25, 0];
    const isMobile = quality.tier === "mobile";
    const camTargetX = activeNode ? targetNodePos[0] * (isMobile ? 0.22 : 0.35) : 0;
    const camTargetY = activeNode ? 0.3 + targetNodePos[1] * 0.25 : isMobile ? 0.05 : 0.25;
    const camTargetZ = isMobile ? (activeNode ? 10.4 : 11.2) : activeNode ? 7.4 : 8.2;

    camera.position.x = THREE.MathUtils.lerp(camera.position.x, camTargetX, 0.05);
    camera.position.y = THREE.MathUtils.lerp(camera.position.y, camTargetY, 0.05);
    camera.position.z = THREE.MathUtils.lerp(camera.position.z, camTargetZ, 0.05);
    camera.lookAt(camTargetX * 0.55, targetNodePos[1] * 0.2 - (isMobile ? 0.28 : 0), 0);

    if (!quality.reducedMotion && coreRef.current) {
      coreRef.current.rotation.y = t * 0.22 + activeStage * 0.45;
      coreRef.current.rotation.x = Math.sin(t * 0.3) * 0.12;
    }
    if (pulsesRef.current) {
      for (let i = 0; i < pulseCount; i++) {
        const curve = curves[i % curves.length];
        const phase = (i / pulseCount + (quality.reducedMotion ? 0.25 : t * 0.2)) % 1;
        curve.getPointAt(phase, vec);
        dummy.position.copy(vec);
        dummy.scale.setScalar(0.048);
        dummy.updateMatrix();
        pulsesRef.current.setMatrixAt(i, dummy.matrix);
      }
      pulsesRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[4, 5, 5]} intensity={2.2} color="#f5e1b8" />
      <pointLight position={[0, 0, 2.5]} intensity={3.2} color="#c9a15a" distance={10} />

      {/* Central AgentDaemon Intelligence Hub */}
      <group ref={coreRef} position={[0, 0, 0]}>
        <mesh material={titaniumMat}>
          <octahedronGeometry args={[0.52, 0]} />
        </mesh>
        <mesh material={goldMat} rotation={[Math.PI / 3, 0.2, 0]}>
          <torusGeometry args={[0.82, 0.022, 12, 64]} />
        </mesh>
        <mesh material={goldMat} rotation={[-Math.PI / 4, 0.5, 0]}>
          <torusGeometry args={[1.05, 0.015, 10, 64]} />
        </mesh>
      </group>

      {/* Connecting Conduits */}
      {tubeGeos.map((geo, idx) => (
        <mesh key={idx} geometry={geo} material={goldMat} />
      ))}

      {/* The parent platform and its three product nodes */}
      {(Object.keys(NODE_POSITIONS) as EcosystemNodeKey[]).map((key) => {
        const pos = NODE_POSITIONS[key];
        const isActive = activeNode === key;
        const mat = key === "arbiter" ? wineMat : key === "incident-agent" ? crimsonMat : key === "gatehub" ? gatehubMat : goldMat;
        const scale = isActive ? 1.24 : 1;
        return (
          <group key={key} position={pos} scale={scale}>
            <mesh material={titaniumMat}>
              <cylinderGeometry args={[0.38, 0.44, 0.24, 6]} />
            </mesh>
            <mesh position={[0, 0.22, 0]} material={mat}>
              <octahedronGeometry args={[0.2, 0]} />
            </mesh>
            <mesh rotation={[Math.PI / 2, 0, 0]} material={mat}>
              <torusGeometry args={[0.56, 0.016, 10, 48]} />
            </mesh>
          </group>
        );
      })}

      {/* Instanced Data Flow Pulses */}
      <instancedMesh ref={pulsesRef} args={[undefined, undefined, pulseCount]}>
        <sphereGeometry args={[1, 8, 8]} />
        <meshStandardMaterial color="#e2c78f" emissive="#c9a15a" emissiveIntensity={1.5} />
      </instancedMesh>
    </>
  );
}

export function EcosystemWorldScene({
  activeNode = null,
  activeStage = 0,
}: {
  activeNode?: EcosystemNodeKey | null;
  activeStage?: number;
}) {
  return (
    <SceneCanvas
      className="ecosystem-3d-canvas"
      cameraPosition={[0, 0.25, 8.2]}
      fov={40}
      fallback={<div className="world-3d-fallback" aria-hidden="true" />}
    >
      {(quality) => (
        <EcosystemAssembly
          quality={quality}
          activeNode={activeNode}
          activeStage={activeStage}
        />
      )}
    </SceneCanvas>
  );
}
