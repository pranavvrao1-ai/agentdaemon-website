import { ArrowUpRight } from "lucide-react";
import { chapterContent, demos, productLink, products, withReferral, type Product } from "@/content/site";
import { Picture } from "@/components/Picture";
import { StepFlow } from "@/components/StepFlow";

type Shot = { src: string; width: number; height: number; title: string; caption: string; href?: string };

/** A sideways strip of real product screens. */
function Evidence({ label, shots, accent }: { label: string; shots: Shot[]; accent: string }) {
  return (
    <div className={`evidence acc-${accent}`}>
      <p className="mono evidence__label">{label}</p>
      <ul className="evidence__strip" role="list" tabIndex={0} aria-label={label}>
        {shots.map((s, i) => (
          <li key={s.src} className="evidence__item">
            <figure>
              <div className="evidence__img">
                <Picture src={s.src} width={s.width} height={s.height} alt={`${s.title}: ${s.caption}`} sizes="(min-width: 64rem) 520px, 82vw" />
              </div>
              <figcaption>
                <span className="mono">{String(i + 1).padStart(2, "0")} · {s.title}</span>
                {s.caption}
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ChapterHead({ p, index, audience }: { p: Product; index: string; audience: string }) {
  return (
    <>
      <p className="kicker reveal">
        <span>{index}</span>
        <span>{audience}</span>
      </p>
      <h2 className="product__name reveal" id={`${p.id}-title`}>{p.name}</h2>
      <p className="product__tagline reveal">{p.tagline}</p>
      <p className="lead reveal">{p.description}</p>
    </>
  );
}

function Actions({ p, secondary }: { p: Product; secondary?: { label: string; href: string; external?: boolean } }) {
  return (
    <div className="product__actions reveal">
      <a className="btn btn--accent" href={productLink(p)} target="_blank" rel="noopener noreferrer">
        {p.cta} <ArrowUpRight size={16} aria-hidden="true" />
      </a>
      {secondary && (
        <a
          className="btn btn--line"
          href={secondary.href}
          {...(secondary.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
        >
          {secondary.label}
          {secondary.external && <ArrowUpRight size={15} aria-hidden="true" />}
        </a>
      )}
      <span className="mono product__host">{p.host}</span>
    </div>
  );
}

export function Products() {
  const byId = (id: string) => products.find((p) => p.id === id);
  const incident = byId("incident-agent");
  const arbiter = byId("arbiter");
  const gatehub = byId("gatehub");
  const stratscope = byId("stratscope");
  const ic = chapterContent.incident;
  const ac = chapterContent.arbiter;
  const gc = chapterContent.gatehub;
  const sc = chapterContent.stratscope;

  return (
    <div id="products">
      {/* 02 — Incident Agent */}
      {incident && (
      <section id={incident.id} className="chapter chapter--right product acc-crimson" data-chapter="incident" aria-labelledby={`${incident.id}-title`}>
        <div className="wrap chapter__inner">
          <div className="chapter__copy">
            <ChapterHead p={incident} index="02" audience={ic.audience} />
            <StepFlow label="How a broken push becomes a verified fix" steps={ic.steps} />
            <Actions p={incident} secondary={{ label: "Watch the walkthrough", href: "#demos" }} />
            <p className="legend">{ic.legend}</p>
          </div>
        </div>
        <div className="wrap">
          <Evidence
            label="Inside Incident Agent"
            accent="crimson"
            shots={[
              { ...incident.image, title: "Architecture", caption: "Connect once; every push and the live app are watched; fixes are sandboxed, tested and pushed." },
              { src: demos.daemon.thumb, width: 1280, height: 577, title: "Walkthrough", caption: `${demos.daemon.text} ${demos.daemon.note}` },
            ]}
          />
        </div>
      </section>
      )}

      {/* 03 — Arbiter */}
      {arbiter && (
      <section id={arbiter.id} className="chapter chapter--left product acc-wine" data-chapter="arbiter" aria-labelledby={`${arbiter.id}-title`}>
        <div className="wrap chapter__inner">
          <div className="chapter__copy">
            <ChapterHead p={arbiter} index="03" audience={ac.audience} />
            <StepFlow label="From submissions to the judges' decision" steps={ac.steps} />
            <ul className="notes reveal" role="list">
              {ac.notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <Actions p={arbiter} secondary={{ label: "View the demo", href: ac.demoHref, external: true }} />
            <p className="legend">{ac.legend}</p>
          </div>
        </div>
        <div className="wrap">
          <Evidence
            label="Inside Arbiter · test event, illustrative data"
            accent="wine"
            shots={[
              { ...arbiter.image, title: "Judging room", caption: "Every project read and run. The judges' order decides." },
              ...demos.arbiter.screens.map((s) => ({ ...s, caption: s.caption.replace(/^Illustrative demo data: /, "") })),
            ]}
          />
        </div>
      </section>
      )}

      {/* 04 — GATE HUB */}
      {gatehub && (
      <section id={gatehub.id} className="chapter chapter--right product gatehub acc-gold" data-chapter="gatehub" aria-labelledby={`${gatehub.id}-title`}>
        <div className="wrap chapter__inner">
          <div className="chapter__copy">
            <p className="kicker reveal">
              <span>04</span>
              <span>{gc.audience}</span>
            </p>
            <div className="gatehub__brand reveal">
              <img src="/images/gatehub/emblem.svg" width={64} height={59} alt="GATE HUB emblem" />
              <h2 className="product__name gatehub__name" id={`${gatehub.id}-title`}>{gatehub.name}</h2>
            </div>
            <p className="product__tagline reveal">{gatehub.tagline}</p>
            <p className="lead reveal">{gatehub.description}</p>
            <dl className="gatehub__stats reveal">
              {gc.stats.map((s) => (
                <div key={s.label}>
                  <dt>{s.label}</dt>
                  <dd>{s.value}</dd>
                </div>
              ))}
            </dl>
            <StepFlow label="A study flow for every stage" steps={gc.steps} />
            <ul className="gatehub__features reveal" role="list">
              {gc.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            <Actions p={gatehub} secondary={{ label: "How it works", href: gc.guideHref, external: true }} />
            <p className="legend">{gc.legend}</p>
            <p className="gatehub__privacy">
              {gc.privacy} <span>{gc.by} · part of the AgentDaemon ecosystem.</span>
            </p>
          </div>
        </div>
        <div className="wrap">
          <Evidence
            label="Inside GATE HUB"
            accent="gold"
            shots={[
              { ...gatehub.image, title: "Study hall", caption: "Home: the exam countdown, the subjects and your progress." },
              ...demos.gatehub.screens,
            ]}
          />
        </div>
      </section>
      )}

      {/* 05 — StratScope: an independent publication, shown in its own wordmark and colours */}
      {stratscope && (
        <section id={stratscope.id} className="chapter chapter--left product scope acc-steel" data-chapter="stratscope" aria-labelledby={`${stratscope.id}-title`}>
          <div className="wrap chapter__inner">
            <div className="chapter__copy">
              <p className="kicker reveal">
                <span>05</span>
                <span>{sc.audience}</span>
              </p>
              <h2 className="product__name scope__name reveal" id={`${stratscope.id}-title`} aria-label={stratscope.name}>
                <span aria-hidden="true">STRAT<em>SCOPE</em></span>
              </h2>
              <p className="mono scope__kind reveal">Independent defence technology publication</p>
              <p className="product__tagline reveal">{stratscope.tagline}</p>
              <p className="lead reveal">{stratscope.description}</p>
              <StepFlow label="The domains it covers" steps={sc.steps} />
              <p className="scope__independence reveal">
                {sc.independence} <span>{sc.by}.</span>
              </p>
              <div className="product__actions reveal">
                <a className="btn btn--scope" href={productLink(stratscope)} target="_blank" rel="noopener noreferrer">
                  {stratscope.cta} <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a className="btn btn--line" href={withReferral(new URL(sc.aboutPath, stratscope.href).toString())} target="_blank" rel="noopener noreferrer">
                  About StratScope <ArrowUpRight size={15} aria-hidden="true" />
                </a>
                <span className="mono product__host">{stratscope.host}</span>
              </div>
              <p className="legend">{sc.legend}</p>
            </div>
          </div>
          <div className="wrap">
            <Evidence
              label="Inside StratScope"
              accent="steel"
              shots={[
                { ...stratscope.image, title: "Front page", caption: "Understanding Defence Technology, One Platform at a Time." },
                { src: "/images/screens/stratscope-article", width: 1440, height: 900, title: "Analysis", caption: "BrahMos: The Game Changer, by Pranav V Rao." },
                { src: "/images/screens/stratscope-categories", width: 1440, height: 900, title: "Domains", caption: "Naval Technology, Air Power, Land Systems and Missile Technology." },
              ]}
            />
          </div>
        </section>
      )}
    </div>
  );
}

