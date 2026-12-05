"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import bank from "@/content/gatehub-bank.json";
import { buildField, FORM_COUNT, type GateBank } from "./forms";
import { CHAPTERS, formWeights } from "./chapters";
import { fieldStore } from "./fieldStore";
import { fieldFragment, fieldVertex } from "./shaders";

export type FieldQuality = {
  count: number;
  dpr: [number, number];
  size: number;
  reducedMotion: boolean;
  wide: boolean;
};

/** The still moment shown when motion is reduced: a pulse halfway along the fix branch, a scan mid-grid. */
const STILL_TIME = 6.5;

function Points({ quality }: { quality: FieldQuality }) {
  const data = useMemo(() => buildField(quality.count, bank as GateBank), [quality.count]);
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    data.forms.forEach((f, k) => g.setAttribute(`aP${k}`, new THREE.BufferAttribute(f, 3)));
    // three.js needs a "position" attribute for bounds; the shader never reads it
    g.setAttribute("position", new THREE.BufferAttribute(data.forms[0], 3));
    g.setAttribute("aTag", new THREE.BufferAttribute(data.tags, 4));
    g.setAttribute("aPath", new THREE.BufferAttribute(data.path, 1));
    g.setAttribute("aGroup", new THREE.BufferAttribute(data.group, 1));
    g.setAttribute("aScope", new THREE.BufferAttribute(data.scope, 2));
    g.setAttribute("aRand", new THREE.BufferAttribute(data.rand, 1));
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -4), 60);
    return g;
  }, [data]);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: fieldVertex,
        fragmentShader: fieldFragment,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: STILL_TIME },
          uW: { value: formWeights(0) },
          uSize: { value: quality.size },
          uPixelRatio: { value: 1 },
          uHighlight: { value: 0 },
          uStep: { value: -1 },
          uIntensity: { value: 1 },
        },
      }),
    [quality.size],
  );
  useEffect(
    () => () => {
      geometry.dispose();
      material.dispose();
    },
    [geometry, material],
  );
  return <points geometry={geometry} material={material} frustumCulled={false} />;
}

function Rig({ quality }: { quality: FieldQuality }) {
  const { camera, gl, size, scene, invalidate } = useThree();
  const weights = useRef(formWeights(0));
  const camPos = useRef(new THREE.Vector3(...CHAPTERS[0].camera));
  const camTarget = useRef(new THREE.Vector3(...CHAPTERS[0].target));
  const offset = useRef(CHAPTERS[0].offset);
  const intensity = useRef(0);
  const highlight = useRef(0);
  const clock = useRef(STILL_TIME);
  const first = useRef(true);

  useEffect(() => fieldStore.subscribe(() => invalidate()), [invalidate]);

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    const s = fieldStore.get();
    const ch = CHAPTERS[s.chapter] ?? CHAPTERS[0];
    const snap = quality.reducedMotion || first.current;
    first.current = false;
    const k = snap ? 1 : 1 - Math.exp(-dt * 2.6);
    const kc = snap ? 1 : 1 - Math.exp(-dt * 2.0);

    const target = formWeights(s.chapter);
    let sum = 0;
    for (let i = 0; i < FORM_COUNT; i++) {
      weights.current[i] += (target[i] - weights.current[i]) * k;
      sum += weights.current[i];
    }
    for (let i = 0; i < FORM_COUNT; i++) weights.current[i] /= sum || 1;

    const px = quality.wide && !quality.reducedMotion ? s.pointer[0] : 0;
    const py = quality.wide && !quality.reducedMotion ? s.pointer[1] : 0;
    // narrow screens see less sideways, so the camera stands further back along the same line of sight
    const back = quality.wide ? 1 : ch.narrow;
    camPos.current.lerp(
      new THREE.Vector3(
        ch.target[0] + (ch.camera[0] - ch.target[0]) * back + px * 1.4,
        ch.target[1] + (ch.camera[1] - ch.target[1]) * back - py * 0.8,
        ch.target[2] + (ch.camera[2] - ch.target[2]) * back,
      ),
      kc,
    );
    camTarget.current.lerp(new THREE.Vector3(...ch.target), kc);
    camera.position.copy(camPos.current);
    camera.lookAt(camTarget.current);

    offset.current += ((quality.wide ? ch.offset : 0) - offset.current) * kc;
    const cam = camera as THREE.PerspectiveCamera;
    // On narrow screens the form sits in the upper part of the screen, above the text.
    const lift = quality.wide ? 0 : size.height * 0.2;
    cam.setViewOffset(size.width, size.height, -offset.current * size.width, lift, size.width, size.height);

    intensity.current += (ch.intensity * (quality.wide ? 1 : 0.95) - intensity.current) * (snap ? 1 : 1 - Math.exp(-dt * 1.5));
    highlight.current = s.chapter === 1 ? s.highlight : 0;
    if (!quality.reducedMotion) clock.current += dt;

    const pts = scene.children.find((c) => (c as THREE.Points).isPoints) as THREE.Points | undefined;
    const mat = pts?.material as THREE.ShaderMaterial | undefined;
    if (mat) {
      mat.uniforms.uTime.value = clock.current;
      mat.uniforms.uW.value = weights.current;
      mat.uniforms.uPixelRatio.value = gl.getPixelRatio();
      mat.uniforms.uHighlight.value = highlight.current;
      mat.uniforms.uStep.value = s.step;
      mat.uniforms.uIntensity.value = intensity.current;
    }
    // keep drawing while a transition is still settling, even in on-demand mode
    if (quality.reducedMotion && Math.abs(target[CHAPTERS[s.chapter].form] - weights.current[CHAPTERS[s.chapter].form]) > 0.001) invalidate();
  });
  return null;
}

export default function FieldScene({ quality, paused, onReady }: { quality: FieldQuality; paused: boolean; onReady: () => void }) {
  return (
    <Canvas
      dpr={quality.dpr}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance", stencil: false, depth: false }}
      camera={{ fov: 34, near: 0.1, far: 140, position: CHAPTERS[0].camera }}
      frameloop={paused ? "never" : quality.reducedMotion ? "demand" : "always"}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0);
        requestAnimationFrame(() => onReady());
      }}
      aria-hidden="true"
      tabIndex={-1}
    >
      <Points quality={quality} />
      <Rig quality={quality} />
    </Canvas>
  );
}
