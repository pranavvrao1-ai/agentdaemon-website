"use client";

import { useEffect, useState } from "react";

export type QualityTier = "desktop" | "tablet" | "mobile";

export type SceneQuality = {
  tier: QualityTier;
  reducedMotion: boolean;
  webglSupported: boolean;
  tabVisible: boolean;
  particleCount: number;
  dpr: [number, number];
  antialias: boolean;
};

function detectWebGL(): boolean {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

function getTier(width: number): QualityTier {
  if (width >= 1024) return "desktop";
  if (width >= 640) return "tablet";
  return "mobile";
}

export function useSceneQuality(): SceneQuality {
  const [tier, setTier] = useState<QualityTier>("desktop");
  const [reducedMotion, setReducedMotion] = useState(false);
  const [webglSupported, setWebglSupported] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);

  useEffect(() => {
    setWebglSupported(detectWebGL());

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => setReducedMotion(mq.matches);
    updateMotion();
    mq.addEventListener("change", updateMotion);

    const updateTier = () => setTier(getTier(window.innerWidth));
    updateTier();
    window.addEventListener("resize", updateTier, { passive: true });

    const updateVis = () => setTabVisible(document.visibilityState === "visible");
    updateVis();
    document.addEventListener("visibilitychange", updateVis);

    return () => {
      mq.removeEventListener("change", updateMotion);
      window.removeEventListener("resize", updateTier);
      document.removeEventListener("visibilitychange", updateVis);
    };
  }, []);

  const particleCount = tier === "desktop" ? 160 : tier === "tablet" ? 80 : 36;
  const dpr: [number, number] =
    tier === "desktop" ? [1, 1.75] : tier === "tablet" ? [1, 1.4] : [1, 1.15];

  return {
    tier,
    reducedMotion,
    webglSupported,
    tabVisible,
    particleCount,
    dpr,
    antialias: tier !== "mobile",
  };
}
