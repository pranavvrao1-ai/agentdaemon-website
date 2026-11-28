"use client";

import { useEffect, useRef } from "react";

/**
 * A muted, looping product recording. It plays only while on screen, never when the visitor prefers
 * reduced motion, and loads nothing until it is close to the viewport.
 */
export function DemoVideo({ src, poster, label, fallback }: { src: string; poster: string; label: string; fallback: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const v = ref.current;
    if (!v || !("IntersectionObserver" in window)) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting && !still.matches) {
          v.play().catch(() => {});
        } else if (!v.paused) {
          v.pause();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);

  return (
    <video
      ref={ref}
      className="demo-video"
      poster={poster}
      muted
      loop
      playsInline
      controls
      preload="none"
      width={1280}
      height={720}
      aria-label={label}
    >
      <source src={src} type="video/webm" />
      <a href={fallback}>Watch the demo on Arbiter</a>
    </video>
  );
}
