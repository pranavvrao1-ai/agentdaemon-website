"use client";

import {
  Component,
  useEffect,
  useRef,
  useState,
  type ErrorInfo,
  type ReactNode,
} from "react";
import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import * as THREE from "three";
import { useSceneQuality, type SceneQuality } from "./useSceneQuality";

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch(_err: Error, _info: ErrorInfo) {
    // Graceful fallback rendered when WebGL context fails
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

export type SceneCanvasProps = {
  className?: string;
  cameraPosition?: [number, number, number];
  fov?: number;
  fallback?: ReactNode;
  children: (quality: SceneQuality) => ReactNode;
};

/**
 * Shared performance-aware 3D Canvas wrapper:
 * - Pauses rendering when offscreen (IntersectionObserver) or when tab is hidden
 * - Adapts DPR, antialiasing, and particle budgets for desktop / tablet / mobile
 * - Respects prefers-reduced-motion
 * - Never blocks pointer events or scrolling
 * - Falls back cleanly if WebGL is unavailable
 */
export function SceneCanvas({
  className = "",
  cameraPosition = [0, 0, 7],
  fov = 40,
  fallback = null,
  children,
}: SceneCanvasProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);
  const quality = useSceneQuality();

  useEffect(() => {
    const el = hostRef.current;
    if (!el || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: "120px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fallbackNode = fallback ?? <div className="scene-fallback" aria-hidden="true" />;

  if (!quality.webglSupported) {
    return (
      <div ref={hostRef} className={`scene-canvas ${className}`.trim()} aria-hidden="true">
        {fallbackNode}
      </div>
    );
  }

  const shouldAnimate = inView && quality.tabVisible;

  return (
    <div ref={hostRef} className={`scene-canvas ${className}`.trim()} aria-hidden="true">
      <WebGLErrorBoundary fallback={fallbackNode}>
        <Canvas
          dpr={quality.dpr}
          frameloop={shouldAnimate ? "always" : "never"}
          camera={{ position: cameraPosition, fov, near: 0.1, far: 60 }}
          gl={{
            antialias: quality.antialias,
            alpha: true,
            powerPreference: "high-performance",
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
          shadows={quality.tier === "desktop"}
          style={{ pointerEvents: "none" }}
        >
          {quality.tier !== "mobile" && (
            <Environment resolution={128} frames={1}>
              <Lightformer
                form="rect"
                intensity={2.2}
                color="#e8e2f0"
                position={[0, 5, 2]}
                rotation={[Math.PI / 2, 0, 0]}
                scale={[10, 2, 1]}
              />
              <Lightformer
                form="rect"
                intensity={1.8}
                color="#c9a15a"
                position={[-6, 1.5, 3]}
                rotation={[0, Math.PI / 2.4, 0]}
                scale={[6, 1.2, 1]}
              />
              <Lightformer
                form="rect"
                intensity={2.0}
                color="#d9252f"
                position={[5.5, -1.5, 1.5]}
                rotation={[0, -Math.PI / 2.2, 0]}
                scale={[5, 0.9, 1]}
              />
              <Lightformer
                form="ring"
                intensity={1.1}
                color="#c3b9cc"
                position={[0, -4, -4]}
                scale={8}
              />
            </Environment>
          )}
          {children(quality)}
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
