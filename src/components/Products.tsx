"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { products } from "@/content/site";
import { Picture } from "./Picture";
import { Reveal } from "./Reveal";
import { ArbiterWorldDynamic, DaemonWorldDynamic } from "./3d/DynamicScenes";

gsap.registerPlugin(ScrollTrigger);

const DAEMON_PIPELINE = [
  "Code enters",
  "System checks",
  "Failure detected",
  "Root cause identified",
  "Fix generated",
  "Verification",
  "GitHub",
];

export function Products() {
  const daemonRef = useRef<HTMLElement>(null);
  const arbiterRef = useRef<HTMLElement>(null);
  const [daemonProgress, setDaemonProgress] = useState(0);
  const [arbiterProgress, setArbiterProgress] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const triggers: ScrollTrigger[] = [];

    if (daemonRef.current) {
      triggers.push(
        ScrollTrigger.create({
          trigger: daemonRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          onUpdate: (s) => setDaemonProgress(s.progress),
        }),
      );
    }

    if (arbiterRef.current) {
      triggers.push(
        ScrollTrigger.create({
          trigger: arbiterRef.current,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
          onUpdate: (s) => setArbiterProgress(s.progress),
        }),
      );
    }

    return () => triggers.forEach((t) => t.kill());
  }, []);

  const daemon = products[0];
  const arbiter = products[1];

  return (
    <section className="section products-3d" id="products" aria-labelledby="products-title">
      <div className="wrap">
        <h2 id="products-title" className="sr-only">
          Products
        </h2>
      </div>

      {/* World 01 — Agent Daemon */}
      <article
        ref={daemonRef}
        id={daemon.id}
        className="world world--crimson"
        aria-labelledby={`${daemon.id}-name`}
      >
        <div className="world__stage" aria-hidden="true">
          <DaemonWorldDynamic progress={daemonProgress} />
          <div className="world__scrim world__scrim--crimson" />
        </div>

        <div className="wrap world__inner">
          <div className="showcase showcase--crimson">
            <Reveal className="showcase__copy">
              <h3 className="showcase__name" id={`${daemon.id}-name`}>
                <span className="showcase__dot" aria-hidden="true" />
                {daemon.name}
              </h3>
              <p className="showcase__tagline">{daemon.tagline}</p>
              <p className="showcase__text">{daemon.description}</p>

              <ol className="pipeline-track" aria-label="Agent Daemon engineering flow">
                {DAEMON_PIPELINE.map((step, idx) => (
                  <li key={step}>
                    <span>{String(idx + 1).padStart(2, "0")}</span>
                    {step}
                  </li>
                ))}
              </ol>

              <div className="showcase__actions">
                <a className="btn btn--crimson" href={daemon.href} rel="noopener">
                  {daemon.cta}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <span className="showcase__host">{daemon.host}</span>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <a
                href={daemon.href}
                rel="noopener"
                className="frame frame--3d"
                aria-label={`${daemon.cta} (opens ${daemon.host})`}
              >
                <div className="frame__inner">
                  <Picture
                    {...daemon.image}
                    sizes="(min-width: 74rem) 680px, (min-width: 60rem) 56vw, 92vw"
                  />
                </div>
              </a>
            </Reveal>
          </div>
        </div>
      </article>

      {/* Architectural transition rule between the two worlds */}
      <div className="world-divider" aria-hidden="true">
        <span className="world-divider__line" />
        <span className="world-divider__node" />
        <span className="world-divider__line" />
      </div>

      {/* World 02 — Arbiter */}
      <article
        ref={arbiterRef}
        id={arbiter.id}
        className="world world--wine"
        aria-labelledby={`${arbiter.id}-name`}
      >
        <div className="world__stage" aria-hidden="true">
          <ArbiterWorldDynamic progress={arbiterProgress} />
          <div className="world__scrim world__scrim--wine" />
        </div>

        <div className="wrap world__inner">
          <div className="showcase showcase--wine showcase--flip">
            <Reveal className="showcase__copy">
              <h3 className="showcase__name" id={`${arbiter.id}-name`}>
                <span className="showcase__dot" aria-hidden="true" />
                {arbiter.name}
              </h3>
              <p className="showcase__tagline">{arbiter.tagline}</p>
              <p className="showcase__text">{arbiter.description}</p>
              <div className="showcase__actions">
                <a className="btn btn--wine" href={arbiter.href} rel="noopener">
                  {arbiter.cta}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <span className="showcase__host">{arbiter.host}</span>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <a
                href={arbiter.href}
                rel="noopener"
                className="frame frame--3d"
                aria-label={`${arbiter.cta} (opens ${arbiter.host})`}
              >
                <div className="frame__inner">
                  <Picture
                    {...arbiter.image}
                    sizes="(min-width: 74rem) 680px, (min-width: 60rem) 56vw, 92vw"
                  />
                </div>
              </a>
            </Reveal>
          </div>
        </div>
      </article>
    </section>
  );
}
