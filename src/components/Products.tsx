"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { DaemonWorldDynamic, ArbiterWorldDynamic } from "@/components/3d/DynamicScenes";
import { Picture } from "@/components/Picture";
import { products } from "@/content/site";

const INCIDENT_STAGES = [
  {
    code: "01",
    name: "Detect",
    detail: "Captures failing CI runs, runtime exceptions, and production error traces automatically.",
  },
  {
    code: "02",
    name: "Isolate",
    detail: "Maps the exact repository commit, dependency tree, and failing execution surface.",
  },
  {
    code: "03",
    name: "Reproduce",
    detail: "Spins up an isolated sandbox container to deterministically trigger the bug.",
  },
  {
    code: "04",
    name: "Diagnose",
    detail: "Analyses stack frames and surrounding code context to pinpoint the true root cause.",
  },
  {
    code: "05",
    name: "Fix",
    detail: "Authors minimal, idiomatic code patches scoped strictly to the verified defect.",
  },
  {
    code: "06",
    name: "Verify",
    detail: "Re-runs the full test suite inside the sandbox to prove the failure is eliminated.",
  },
  {
    code: "07",
    name: "Ship",
    detail: "Opens a clean GitHub pull request with reproduction evidence ready for human review.",
  },
];

const ARBITER_STAGES = [
  {
    code: "01",
    name: "Ingest",
    detail: "Collects each team's repository, live site, and submission for the event.",
  },
  {
    code: "02",
    name: "Execute",
    detail: "Builds and tests each project on a clean computer, then opens the live site on a laptop and phone.",
  },
  {
    code: "03",
    name: "Evaluate",
    detail: "Creates a plain report for each team against the organiser's criteria, with findings and evidence.",
  },
  {
    code: "04",
    name: "Verdict",
    detail: "Recommends a ranking for judges to review. Judges make the final decision.",
  },
];

const GATEHUB_STAGES = [
  { code: "01", name: "Learn", detail: "Follow curriculum, notes, and university lecture plans by subject." },
  { code: "02", name: "Practise", detail: "Solve previous-year questions by topic with worked explanations." },
  { code: "03", name: "Test", detail: "Take timed GATE-style tests with a question palette and negative marking for MCQs." },
  { code: "04", name: "Review", detail: "Check records, accuracy, and topics that need more practice." },
];

function useScrollProgress(ref: React.RefObject<HTMLElement | null>) {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const p = Math.min(1, Math.max(0, (vh - r.top) / (vh + el.offsetHeight)));
      setProgress(p);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    const incidentProduct = products[0];
  const arbiterProduct = products[1];

  return () => window.removeEventListener("scroll", onScroll);
  }, [ref]);
  return progress;
}

export function Products() {
  const incidentRef = useRef<HTMLDivElement>(null);
  const arbiterRef = useRef<HTMLDivElement>(null);
  const incidentProgress = useScrollProgress(incidentRef);
  const arbiterProgress = useScrollProgress(arbiterRef);

  const [incidentStage, setIncidentStage] = useState<number>(0);
  const [arbiterStage, setArbiterStage] = useState<number>(0);
  const [gatehubStage, setGatehubStage] = useState<number>(0);

  const incidentProduct = products[0];
  const arbiterProduct = products[1];
  const gatehubProduct = products[2];

  return (
    <section id="products" className="section-band products-band">
      <div className="container">
        <div className="chapter-header">
          <span className="chapter-code">02 // FLAGSHIP SYSTEMS</span>
          <h2 className="section-title">Three products for builders, organizers, and GATE CSE learners.</h2>
        </div>

        {/* SYSTEM 01 — INCIDENT AGENT */}
        <article id="incident-agent" ref={incidentRef} className="product-world product-world--crimson">
          <div className="world-bg-3d" aria-hidden="true">
            <DaemonWorldDynamic progress={incidentProgress} activeStage={incidentStage} />
          </div>

          <div className="world-grid">
            <div className="world-copy">
              <div className="world-kicker-row">
                <span className="world-index">SYSTEM 01</span>
                <span className="world-domain">{incidentProduct.host}</span>
              </div>

              <h3 className="world-title">Incident Agent</h3>
              <p className="world-tagline">{incidentProduct.tagline}</p>
              <p className="world-desc">{incidentProduct.description}</p>

              {/* Interactive 7-Stage Pipeline */}
              <div className="stage-explorer">
                <span className="stage-explorer-label">
                  Interactive Pipeline — Select a stage to inspect 3D focus
                </span>
                <div className="stage-pills" role="tablist" aria-label="Incident Agent pipeline stages">
                  {INCIDENT_STAGES.map((st, idx) => (
                    <button
                      key={st.code}
                      type="button"
                      role="tab"
                      aria-selected={incidentStage === idx}
                      className={`stage-pill${incidentStage === idx ? " is-active" : ""}`}
                      onClick={() => setIncidentStage(idx)}
                    >
                      <span>{st.code}</span>
                      <span>{st.name}</span>
                    </button>
                  ))}
                </div>
                <p className="stage-detail">{INCIDENT_STAGES[incidentStage].detail}</p>
              </div>

              <div className="world-actions">
                <a
                  href={incidentProduct.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <span>{incidentProduct.cta}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a href="#demos" className="btn-ghost">
                  <span>Watch walkthrough</span>
                </a>
              </div>
            </div>

            <div className="world-visual">
              <figure className="architectural-frame">
                <Picture
                  src={incidentProduct.image.src}
                  alt={incidentProduct.image.alt}
                  width={incidentProduct.image.width}
                  height={incidentProduct.image.height}
                  sizes="(min-width: 62rem) 560px, 92vw"
                />
                <figcaption>
                  <span>Incident Agent Architecture</span>
                  <span>Isolated Sandbox → Verified PR</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </article>

        {/* SYSTEM 02 — ARBITER */}
        <article id="arbiter" ref={arbiterRef} className="product-world product-world--wine">
          <div className="world-bg-3d" aria-hidden="true">
            <ArbiterWorldDynamic progress={arbiterProgress} activeStage={arbiterStage} />
          </div>

          <div className="world-grid world-grid--reverse">
            <div className="world-copy">
              <div className="world-kicker-row">
                <span className="world-index">SYSTEM 02</span>
                <span className="world-domain">{arbiterProduct.host}</span>
              </div>

              <h3 className="world-title">{arbiterProduct.name}</h3>
              <p className="world-tagline">{arbiterProduct.tagline}</p>
              <p className="world-desc">{arbiterProduct.description}</p>
              <p className="product-principle">Judges decide; Arbiter recommends.</p>

              {/* Interactive 4-Stage Judging Flow */}
              <div className="stage-explorer">
                <span className="stage-explorer-label">
                  Judging Protocol — Select a stage to orbit 3D arena
                </span>
                <div className="stage-pills" role="tablist" aria-label="Arbiter judging stages">
                  {ARBITER_STAGES.map((st, idx) => (
                    <button
                      key={st.code}
                      type="button"
                      role="tab"
                      aria-selected={arbiterStage === idx}
                      className={`stage-pill${arbiterStage === idx ? " is-active" : ""}`}
                      onClick={() => setArbiterStage(idx)}
                    >
                      <span>{st.code}</span>
                      <span>{st.name}</span>
                    </button>
                  ))}
                </div>
                <p className="stage-detail">{ARBITER_STAGES[arbiterStage].detail}</p>
              </div>

              <div className="world-actions">
                <a
                  href={arbiterProduct.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <span>{arbiterProduct.cta}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a href="#demos" className="btn-ghost">
                  <span>View judging demo</span>
                </a>
              </div>
            </div>

            <div className="world-visual">
              <figure className="architectural-frame">
                <Picture
                  src={arbiterProduct.image.src}
                  alt={arbiterProduct.image.alt}
                  width={arbiterProduct.image.width}
                  height={arbiterProduct.image.height}
                  sizes="(min-width: 62rem) 560px, 92vw"
                />
                <figcaption>
                  <span>Arbiter Judging Room</span>
                  <span>Live Execution &amp; Rubric Evidence</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </article>

        {/* SYSTEM 03 — GATE HUB */}
        <article id="gatehub" className="product-world product-world--gatehub">
          <div className="world-grid">
            <div className="world-copy">
              <div className="world-kicker-row">
                <span className="world-index">SYSTEM 03</span>
                <span className="world-domain">samuel777822.github.io/GateHub</span>
              </div>

              <h3 className="world-title">{gatehubProduct.name}</h3>
              <p className="world-tagline">{gatehubProduct.tagline}</p>
              <p className="world-desc">{gatehubProduct.description}</p>

              <div className="stage-explorer">
                <span className="stage-explorer-label">A study flow for every stage of preparation</span>
                <div className="stage-pills" role="tablist" aria-label="GATE HUB study flow">
                  {GATEHUB_STAGES.map((stage, idx) => (
                    <button
                      key={stage.code}
                      type="button"
                      role="tab"
                      aria-selected={gatehubStage === idx}
                      className={`stage-pill${gatehubStage === idx ? " is-active" : ""}`}
                      onClick={() => setGatehubStage(idx)}
                    >
                      <span>{stage.code}</span>
                      <span>{stage.name}</span>
                    </button>
                  ))}
                </div>
                <p className="stage-detail">{GATEHUB_STAGES[gatehubStage].detail}</p>
              </div>

              <div className="world-actions">
                <a
                  href={gatehubProduct.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary"
                >
                  <span>Explore GATE HUB</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <Link href="/gatehub" className="btn-ghost">
                  <span>How it works</span>
                </Link>
              </div>
            </div>

            <div className="world-visual">
              <figure className="architectural-frame">
                <Picture
                  src={gatehubProduct.image.src}
                  alt={gatehubProduct.image.alt}
                  width={gatehubProduct.image.width}
                  height={gatehubProduct.image.height}
                  sizes="(min-width: 62rem) 560px, 92vw"
                />
                <figcaption>
                  <span>GATE HUB Study Hall</span>
                  <span>Free for every aspirant</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </article>
      </div>
    </section>
  );
}
