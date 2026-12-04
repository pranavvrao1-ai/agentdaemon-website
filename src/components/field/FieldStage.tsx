"use client";

import { Component, useEffect, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { chapterById } from "./chapters";
import { fieldStore } from "./fieldStore";
import type { FieldQuality } from "./FieldScene";

const FieldScene = dynamic(() => import("./FieldScene"), { ssr: false });

class SceneBoundary extends Component<{ children: ReactNode; onError: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

function pickQuality(): FieldQuality {
  const w = window.innerWidth;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const cores = navigator.hardwareConcurrency || 4;
  const lowPower = coarse && cores <= 4;
  if (w < 640 || lowPower) return { count: 6000, dpr: [1, 1.5], size: 2.0, reducedMotion, wide: false };
  if (w < 1100) return { count: 9000, dpr: [1, 1.5], size: 1.7, reducedMotion, wide: w >= 900 };
  return { count: 14000, dpr: [1, 1.75], size: 1.0, reducedMotion, wide: true };
}

/** Keeps the field's chapter in step with the section in the middle of the viewport. */
function useChapterSync() {
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let found: string | null = null;
      for (const el of document.querySelectorAll<HTMLElement>("[data-chapter]")) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) found = el.dataset.chapter ?? null;
      }
      const chapter = chapterById(found ?? (window.scrollY < 50 ? "hero" : "quiet"));
      if (chapter !== fieldStore.get().chapter) fieldStore.set({ chapter, step: -1 });
      document.documentElement.dataset.chapter = found ?? "quiet";
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      fieldStore.set({ pointer: [(e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1] });
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pointermove", onPointer);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
}

/**
 * The fixed 3D field behind the page. The page is complete without it: until the scene loads, and on devices
 * without WebGL, a still gradient takes its place.
 */
export function FieldStage({ start = "hero" }: { start?: string }) {
  const [quality, setQuality] = useState<FieldQuality | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "fallback">("loading");
  const [hidden, setHidden] = useState(false);
  useChapterSync();

  useEffect(() => {
    fieldStore.set({ chapter: chapterById(start) });
    if (!webglAvailable()) {
      setStatus("fallback");
      return;
    }
    let width = window.innerWidth;
    setQuality(pickQuality());
    const onResize = () => {
      // rebuild only when crossing a size class, not on every mobile toolbar resize
      const next = pickQuality();
      setQuality((q) => (q && q.count === next.count && q.wide === next.wide ? q : next));
      width = window.innerWidth;
    };
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onMotion = () => setQuality(pickQuality());
    const onVis = () => setHidden(document.visibilityState !== "visible");
    window.addEventListener("resize", onResize);
    mq.addEventListener("change", onMotion);
    document.addEventListener("visibilitychange", onVis);
    return () => {
      void width;
      window.removeEventListener("resize", onResize);
      mq.removeEventListener("change", onMotion);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [start]);

  return (
    <div className="field" data-status={status} aria-hidden="true">
      <div className="field__fallback" />
      {quality && status !== "fallback" && (
        <SceneBoundary onError={() => setStatus("fallback")}>
          <div className="field__canvas">
            <FieldScene quality={quality} paused={hidden} onReady={() => setStatus("ready")} />
          </div>
        </SceneBoundary>
      )}
    </div>
  );
}
