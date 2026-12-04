"use client";

import { useEffect } from "react";

/**
 * Tracks `window.visualViewport` height so mobile chat layouts resize
 * cleanly above the Android/iOS soft keyboard without overlapping messages.
 */
export function useVisualViewport(active: boolean = true) {
  useEffect(() => {
    if (!active || typeof window === "undefined") return;

    const root = document.documentElement;
    const update = () => {
      const vv = window.visualViewport;
      const height = vv ? vv.height : window.innerHeight;
      root.style.setProperty("--vvh", `${Math.round(height)}px`);
    };

    update();
    window.addEventListener("resize", update, { passive: true });
    window.visualViewport?.addEventListener("resize", update, { passive: true });
    window.visualViewport?.addEventListener("scroll", update, { passive: true });

    return () => {
      window.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
      root.style.removeProperty("--vvh");
    };
  }, [active]);
}
