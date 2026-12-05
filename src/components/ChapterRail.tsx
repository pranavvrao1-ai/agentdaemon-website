"use client";

import { useEffect, useState } from "react";

const ITEMS = [
  { id: "overview", label: "Overview", chapter: "hero" },
  { id: "ecosystem", label: "Ecosystem", chapter: "ecosystem" },
  { id: "incident-agent", label: "Incident Agent", chapter: "incident" },
  { id: "arbiter", label: "Arbiter", chapter: "arbiter" },
  { id: "gatehub", label: "GATE HUB", chapter: "gatehub" },
  { id: "stratscope", label: "StratScope", chapter: "stratscope" },
  { id: "demos", label: "Demos", chapter: "quiet" },
  { id: "contact", label: "Contact", chapter: "quiet" },
];

/** A slim table of contents on the right edge of wide screens, marking the section in view. */
export function ChapterRail() {
  const [active, setActive] = useState("overview");
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const mid = window.innerHeight * 0.5;
      let current = "overview";
      for (const item of ITEMS) {
        const el = document.getElementById(item.id);
        if (el && el.getBoundingClientRect().top <= mid) current = item.id;
      }
      setActive(current);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return (
    <nav className="rail" aria-label="On this page">
      <ol role="list">
        {ITEMS.map((item, i) => (
          <li key={item.id}>
            <a href={`#${item.id}`} aria-current={active === item.id ? "location" : undefined}>
              <span className="rail__n">0{i}</span>
              <span className="rail__label">{item.label}</span>
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
