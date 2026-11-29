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
          {children(quality)}
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
