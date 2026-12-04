"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { EcosystemWorldDynamic } from "@/components/3d/DynamicScenes";
import type { EcosystemNodeKey } from "@/components/3d/EcosystemWorld";
import { products } from "@/content/site";

const ECOSYSTEM_NODES: Array<{
  key: EcosystemNodeKey;
  code: string;
  role: string;
  title: string;
  summary: string;
  points: string[];
  href?: string;
  accent: "gold" | "crimson" | "wine" | "gatehub";
}> = [
  {
    key: "agentdaemon",
    code: "CORE",
    role: "Parent Intelligence Platform",
    title: "AgentDaemon",
    summary:
      "AgentDaemon is the parent company and platform for three products: Incident Agent, Arbiter, and GATE HUB.",
    points: [
      "Sandboxed execution & deterministic reproduction",
      "Evidence-first verification before output",
      "Unified telemetry & human-in-the-loop control",
    ],
    accent: "gold",
  },
  {
    key: "incident-agent",
    code: "01",
    role: "Autonomous Debugging & Self-Healing",
    title: "Incident Agent",
    summary: products[0].description,
    points: [
      "Watches logs, CI failures, and runtime stack traces",
      "Reproduces bugs and validates fixes in isolated sandboxes",
      "Opens clean, test-verified pull requests on GitHub",
    ],
    href: products[0].href,
    accent: "crimson",
  },
  {
    key: "arbiter",
    code: "02",
    role: "Evidence-backed Hackathon Evaluation",
    title: products[1].name,
    summary: products[1].description,
    points: [
      "Collects each team's repository, live site, and submission",
      "Builds and tests projects, then opens sites on laptop and phone",
      "Reports against organiser criteria and recommends a ranking",
    ],
    href: products[1].href,
    accent: "wine",
  },
  {
    key: "gatehub",
    code: "03",
    role: "GATE CSE Study Platform",
    title: products[2].name,
    summary: products[2].description,
    points: [
      "3,692 previous-year questions with worked explanations",
      "Topic practice, timed tests, and performance analysis",
      "Installable offline app with progress stored in your browser",
    ],
    href: products[2].href,
    accent: "gatehub",
  },
];

const LOOP_STAGES = [
  {
    step: "01",
    label: "Observe",
    detail: "Receives software telemetry and project submissions from across the product ecosystem.",
  },
  {
    step: "02",
    label: "Analyse",
    detail: "Finds software failure causes and organizes evidence for human review.",
  },
  {
    step: "03",
    label: "Coordinate",
    detail: "Runs isolated software checks and gathers repeatable evidence where the product needs it.",
  },
  {
    step: "04",
    label: "Act",
    detail: "Prepares proposed fixes and clear reports for people to review.",
  },
];

const ARBITER_STAGES = [
  { step: "01", label: "Ingest", detail: "Collect each team's repository, live site, and event submission." },
  { step: "02", label: "Execute", detail: "Build and test each project on a clean computer, then open its live site on a laptop and phone." },
  { step: "03", label: "Evaluate", detail: "Create a plain report for each team against the organiser's criteria." },
  { step: "04", label: "Verdict", detail: "Recommend a ranking. Judges make the final decision." },
];

const GATEHUB_STAGES = [
  { step: "01", label: "Learn", detail: "Explore curriculum, searchable notes, and lecture plans by subject." },
  { step: "02", label: "Practise", detail: "Work through previous-year questions with explanations, organised by topic." },
  { step: "03", label: "Test", detail: "Take timed GATE-style tests with a question palette and negative marking for MCQs." },
  { step: "04", label: "Review", detail: "See your records, accuracy, and topics that need more practice." },
];

export function EcosystemSection() {
  const [activeNode, setActiveNode] = useState<EcosystemNodeKey>("agentdaemon");
  const [activeStage, setActiveStage] = useState<number>(0);

  const selected = ECOSYSTEM_NODES.find((n) => n.key === activeNode) ?? ECOSYSTEM_NODES[0];
  const stages = selected.key === "gatehub"
    ? GATEHUB_STAGES
    : selected.key === "arbiter"
      ? ARBITER_STAGES
      : LOOP_STAGES;

  return (
    <section id="ecosystem" className="section-band ecosystem-band">
      <div className="container">
        <div className="chapter-header">
          <span className="chapter-code">01 // ECOSYSTEM ARCHITECTURE</span>
          <h2 className="section-title">One parent platform. Three products.</h2>
          <p className="section-lead">
            AgentDaemon brings together Incident Agent for software reliability, Arbiter for
            hackathon judging, and GATE HUB, a standalone study platform for GATE CSE.
          </p>
        </div>

        <div className="ecosystem-layout">
          {/* Interactive Spatial 3D Constellation */}
          <div className="ecosystem-stage-wrap">
            <EcosystemWorldDynamic activeNode={activeNode} activeStage={activeStage} />

            <div className="ecosystem-node-pills" role="tablist" aria-label="Select ecosystem system">
              {ECOSYSTEM_NODES.map((node) => {
                const isSelected = node.key === activeNode;
                return (
                  <button
                    key={node.key}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    className={`eco-pill eco-pill--${node.accent}${isSelected ? " is-active" : ""}`}
                    onClick={() => setActiveNode(node.key)}
                  >
                    <span className="eco-pill-code">{node.code}</span>
                    <span>{node.title}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Architectural Specification Panel */}
          <div className="ecosystem-spec">
            <div className="eco-spec-header">
              <span className={`eco-spec-role eco-spec-role--${selected.accent}`}>
                {selected.role}
              </span>
              <h3 className="eco-spec-title">{selected.title}</h3>
              <p className="eco-spec-summary">{selected.summary}</p>
            </div>

            <ul className="eco-spec-list">
              {selected.points.map((pt) => (
                <li key={pt}>{pt}</li>
              ))}
            </ul>

            {selected.href ? (
              <a
                href={selected.href}
                target="_blank"
                rel="noopener noreferrer"
                className="eco-launch-link"
              >
                <span>Open {selected.title}</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ) : (
              <a href="#products" className="eco-launch-link">
                <span>Inspect flagship systems below</span>
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            )}

            {/* 4-Stage Operational Loop */}
            <div className="eco-loop">
              <span className="eco-loop-label">{selected.key === "gatehub" ? "Study Flow" : selected.key === "arbiter" ? "Judging Workflow" : "Operational Loop"}</span>
              <div className="eco-loop-tabs" role="tablist" aria-label={selected.key === "gatehub" ? "GATE HUB study flow" : "Operational loop stages"}>
                {stages.map((st, idx) => (
                  <button
                    key={st.step}
                    type="button"
                    role="tab"
                    aria-selected={activeStage === idx}
                    className={`eco-loop-tab${activeStage === idx ? " is-active" : ""}`}
                    onClick={() => setActiveStage(idx)}
                  >
                    <span className="loop-step">{st.step}</span>
                    <span>{st.label}</span>
                  </button>
                ))}
              </div>
              <p className="eco-loop-detail">{stages[activeStage]?.detail ?? stages[0].detail}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
