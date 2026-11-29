"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDownRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { hero, products } from "@/content/site";
import { Picture } from "./Picture";
import { GuardianCrestDynamic } from "./3d/DynamicScenes";

gsap.registerPlugin(ScrollTrigger);

export function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const trigger = ScrollTrigger.create({
      trigger: el,
      start: "top top",
      end: "bottom top",
      scrub: true,
      onUpdate: (self) => setScrollProgress(self.progress),
    });

    return () => trigger.kill();
  }, []);

  return (
    <section ref={sectionRef} className="hero hero--3d" aria-labelledby="hero-title">
      <div className="hero__stage" aria-hidden="true">
        <GuardianCrestDynamic scrollProgress={scrollProgress} />
        <div className="hero__vignette" />
      </div>

      <div className="wrap hero__content">
        <div className="hero__copy">
          <p className="hero__eyebrow">Agent Daemon</p>
          <h1 id="hero-title" className="h-xl">
            <span>{hero.title}</span>{" "}
            <span className="hero__title-muted">{hero.titleSecond}</span>
          </h1>
          <p className="lead">{hero.lead}</p>
          <div className="hero__actions">
            <a className="btn btn--primary" href={hero.primary.href}>
              {hero.primary.label}
            </a>
            <a className="btn btn--ghost" href={hero.secondary.href}>
              {hero.secondary.label}
            </a>
          </div>
        </div>

        <ul className="tiles tiles--3d" role="list" aria-label="Our products">
          {products.map((p) => (
            <li key={p.id}>
              <a className={`tile tile--${p.accent}`} href={`#${p.id}`}>
                <div className="tile__head">
                  <div>
                    <p className="tile__name">{p.name}</p>
                    <p className="tile__tagline">{p.tagline}</p>
                  </div>
                  <ArrowDownRight className="tile__arrow" size={20} aria-hidden="true" />
                </div>
                <div className="tile__media">
                  <Picture
                    {...p.image}
                    alt=""
                    sizes="(min-width: 48rem) 480px, 92vw"
                    priority
                  />
                </div>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
