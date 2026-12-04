"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { GuardianCrestDynamic } from "@/components/3d/DynamicScenes";
import { hero, products } from "@/content/site";

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, el.offsetHeight);
      const p = Math.min(1, Math.max(0, -rect.top / total));
      setScrollProgress(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const incidentProduct = products[0];
  const arbiterProduct = products[1];
  const gatehubProduct = products[2];

  return (
    <section id="overview" ref={sectionRef} className="hero-stage">
      {/* Spatial 3D Autonomous Intelligence Engine */}
      <div className="hero-spatial-layer" aria-hidden="true">
        <GuardianCrestDynamic scrollProgress={scrollProgress} />
        <div className="hero-vignette" />
      </div>

      <div className="container hero-grid">
        <div className="hero-editorial">
          <div className="hero-eyebrow-row">
            <span className="chapter-code">00 // PARENT PLATFORM</span>
            <span className="hero-eyebrow-sep" aria-hidden="true" />
            <span className="hero-eyebrow">AGENTDAEMON · BENGALURU</span>
          </div>

          <h1 className="hero-title">
            <span className="hero-title-primary">{hero.title}</span>
            <span className="hero-title-secondary">{hero.titleSecond}</span>
          </h1>

          <p className="hero-lead">{hero.lead}</p>

          <div className="hero-actions">
            <Link href="#ecosystem" className="btn-primary">
              <span>Explore ecosystem</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href={hero.secondary.href} className="btn-ghost">
              <span>{hero.secondary.label}</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Architectural Bottom Telemetry Strip */}
      <div className="hero-bottom-strip">
        <div className="container hero-strip-inner">
          <div className="hero-product-links">
            <a
              href={incidentProduct.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-strip-item"
            >
              <span className="strip-index">01</span>
              <div className="strip-meta">
                <strong>Incident Agent</strong>
                <span>{incidentProduct.tagline}</span>
              </div>
              <ArrowUpRight size={15} className="strip-arrow" aria-hidden="true" />
            </a>

            <a
              href={arbiterProduct.href}
              target="_blank"
              rel="noopener noreferrer"
              className="hero-strip-item"
            >
              <span className="strip-index">02</span>
              <div className="strip-meta">
                <strong>{arbiterProduct.name}</strong>
                <span>{arbiterProduct.tagline}</span>
              </div>
              <ArrowUpRight size={15} className="strip-arrow" aria-hidden="true" />
            </a>
            <a
              href={gatehubProduct.storyHref}
              className="hero-strip-item hero-strip-item--gatehub"
            >
              <span className="strip-index">03</span>
              <div className="strip-meta">
                <strong>GATE HUB</strong>
                <span>{gatehubProduct.tagline}</span>
              </div>
              <ArrowUpRight size={15} className="strip-arrow" aria-hidden="true" />
            </a>
          </div>

          <a href="#ecosystem" className="scroll-cue" aria-label="Scroll to ecosystem">
            <span className="scroll-cue-line" aria-hidden="true" />
            <span>Scroll to explore</span>
          </a>
        </div>
      </div>
    </section>
  );
}
