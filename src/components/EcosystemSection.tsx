"use client";

import { useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { EcosystemWorldDynamic } from "./3d/DynamicScenes";
import type { EcosystemNodeKey } from "./3d/EcosystemWorld";
import { Reveal } from "./Reveal";

const ECOSYSTEM_PRODUCTS: Array<{
  key: EcosystemNodeKey;
  name: string;
  role: string;
  description: string;
  href: string;
  host: string;
  external: boolean;
}> = [
  {
    key: "agentdaemon",
    name: "AgentDaemon",
    role: "Parent Platform",
    description:
      "The technology studio behind our autonomous engineering and evaluation systems.",
    href: "#products",
    host: "agentdaemon.xyz",
    external: false,
  },
  {
    key: "incident-agent",
    name: "Incident Agent",
    role: "Push Guard & Fix Engine",
    description:
      "Catches bugs on every GitHub push, diagnoses failures in an isolated sandbox, and pushes verified fixes back.",
    href: "https://incidentagent.agentdaemon.xyz",
    host: "incidentagent.agentdaemon.xyz",
    external: true,
  },
  {
    key: "arbiter",
    name: "Arbiter",
    role: "Automated Judging",
    description:
      "Reads every hackathon submission, tests live applications, and produces evidence-backed briefs for judges.",
    href: "https://arbiter.agentdaemon.xyz",
    host: "arbiter.agentdaemon.xyz",
    external: true,
  },
];

const WORKFLOW_STAGES = [
  {
    step: "01",
    label: "Observe",
    detail: "Watch repository pushes, live application telemetry, and hackathon submissions.",
  },
  {
    step: "02",
    label: "Analyse",
    detail: "Run isolated checks, trace root causes, and evaluate projects against criteria.",
  },
  {
    step: "03",
    label: "Coordinate",
    detail: "Assemble verified fixes, evidence-backed briefs, and structured recommendations.",
  },
  {
    step: "04",
    label: "Act",
    detail: "Open fix pull requests and deliver clear reports while humans stay in control.",
  },
];

export function EcosystemSection() {
  const [activeNode, setActiveNode] = useState<EcosystemNodeKey | null>(null);
  const [activeStage, setActiveStage] = useState(0);

  return (
    <section className="section ecosystem" id="ecosystem" aria-labelledby="ecosystem-title">
      <div className="ecosystem__stage" aria-hidden="true">
        <EcosystemWorldDynamic activeNode={activeNode} activeStage={activeStage} />
        <div className="ecosystem__scrim" />
      </div>

      <div className="wrap ecosystem__inner">
        <Reveal className="section__head">
          <p className="eyebrow">The Ecosystem</p>
          <h2 id="ecosystem-title" className="h-lg">
            One platform. Three connected systems.
          </h2>
          <p className="lead" style={{ marginTop: "0.9rem" }}>
            Hover or select any node to inspect how AgentDaemon, Incident Agent, and Arbiter operate together.
          </p>
        </Reveal>

        <div className="ecosystem__nodes" role="list" aria-label="AgentDaemon ecosystem products">
          {ECOSYSTEM_PRODUCTS.map((item) => {
            const isSelected = activeNode === item.key;
            return (
              <div
                key={item.key}
                role="listitem"
                className={`eco-node eco-node--${item.key} ${isSelected ? "eco-node--active" : ""}`}
                onMouseEnter={() => setActiveNode(item.key)}
                onMouseLeave={() => setActiveNode(null)}
                onFocus={() => setActiveNode(item.key)}
              >
                <div className="eco-node__top">
                  <span className="eco-node__role">{item.role}</span>
                  <span className="eco-node__host">{item.host}</span>
                </div>
                <h3 className="eco-node__name">{item.name}</h3>
                <p className="eco-node__desc">{item.description}</p>
                <a
                  className="textlink"
                  href={item.href}
                  rel={item.external ? "noopener" : undefined}
                >
                  {item.external ? `Open ${item.name}` : "Explore architecture"}
                  <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            );
          })}
        </div>

        <div className="ecosystem__workflow" aria-label="How the platform works">
          <div className="workflow-tabs" role="tablist" aria-label="Platform workflow stages">
            {WORKFLOW_STAGES.map((st, idx) => (
              <button
                key={st.step}
                type="button"
                role="tab"
                aria-selected={activeStage === idx}
                className={`workflow-tab ${activeStage === idx ? "workflow-tab--active" : ""}`}
                onClick={() => setActiveStage(idx)}
              >
                <span className="workflow-tab__num">{st.step}</span>
                <span>{st.label}</span>
              </button>
            ))}
          </div>
          <p className="workflow-detail">{WORKFLOW_STAGES[activeStage].detail}</p>
        </div>
      </div>
    </section>
  );
}
