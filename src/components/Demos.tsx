import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { demos } from "@/content/site";
import { YouTubeDemo } from "./YouTubeDemo";
import { Picture } from "./Picture";

export function Demos() {
  const a = demos.arbiter;
  const g = demos.gatehub;
  const d = demos.daemon;

  return (
    <section id="demos" className="section-band demos-band" aria-labelledby="demos-title">
      <div className="container">
        <div className="chapter-header">
          <span className="chapter-code">03 // LIVE DEMONSTRATIONS</span>
          <h2 id="demos-title" className="section-title">
            {demos.title}
          </h2>
          <p className="section-lead">{demos.text}</p>
        </div>

        {/* Current Arbiter product preview. The old demo recording showed Arbiter's previous design, so this
            still of the new home links to the live demo until the team sends a new recording. */}
        <div className="demo-row">
          <div className="demo-copy">
            <span className="world-index">CURRENT PRODUCT PREVIEW · ARBITER</span>
            <h3 className="demo-heading">{a.title}</h3>
            <p className="demo-desc">{a.text}</p>
            <a
              className="eco-launch-link"
              href={a.fallback}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Open Arbiter</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>

          <div className="demo-media-frame">
            <a href={a.fallback} target="_blank" rel="noopener noreferrer" aria-label="Open the live Arbiter demo">
              <Picture
                src="/images/products/arbiter-home-current"
                width={1440}
                height={900}
                alt="Current Arbiter homepage preview in its dark Crimson design."
                sizes="(min-width: 62rem) 620px, 92vw"
              />
            </a>
          </div>
        </div>

        {/* 4 Arbiter Screenshots */}
        <ul className="demo-screens-grid" role="list" aria-label="Screens from the Arbiter demo">
          {a.screens.map((s, i) => (
            <li className="demo-screen-item" key={s.src}>
              <div className="demo-screen-thumb">
                <Picture
                  src={s.src}
                  width={s.width}
                  height={s.height}
                  alt={`Arbiter, ${s.title.toLowerCase()}: ${s.caption}`}
                  sizes="(min-width: 60rem) 420px, 85vw"
                />
              </div>
              <div className="demo-screen-meta">
                <span className="demo-screen-idx">
                  {String(i + 1).padStart(2, "0")} · {s.title}
                </span>
                <p>{s.caption}</p>
              </div>
            </li>
          ))}
        </ul>

        <p className="demo-note">Arbiter names, event details, scores, and certificate details shown here are illustrative demo data.</p>

        {/* GATE HUB: the standalone study application */}
        <div className="demo-row demo-row--reverse">
          <div className="demo-copy">
            <span className="world-index">STUDY APP 03 · GATE HUB</span>
            <h3 className="demo-heading">{g.title}</h3>
            <p className="demo-desc">{g.text}</p>
            <a className="eco-launch-link" href={g.fallback} target="_blank" rel="noopener noreferrer">
              <span>Open GATE HUB</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <Link href="/gatehub" className="eco-launch-link">
              <span>How it works</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </div>

          <div className="demo-media-frame">
            <Picture
              src="/images/products/gatehub-home"
              width={1440}
              height={900}
              alt="GATE HUB's study hall with its GATE countdown and subject list."
              sizes="(min-width: 62rem) 620px, 92vw"
            />
          </div>
        </div>

        <ul className="demo-screens-grid" role="list" aria-label="Screens from the GATE HUB study app">
          {g.screens.map((s, i) => (
            <li className="demo-screen-item" key={s.src}>
              <div className="demo-screen-thumb">
                <Picture
                  src={s.src}
                  width={s.width}
                  height={s.height}
                  alt={`GATE HUB ${s.title.toLowerCase()}: ${s.caption}`}
                  sizes="(min-width: 60rem) 420px, 85vw"
                />
              </div>
              <div className="demo-screen-meta">
                <span className="demo-screen-idx">{String(i + 1).padStart(2, "0")} · {s.title}</span>
                <p>{s.caption}</p>
              </div>
            </li>
          ))}
        </ul>

        {/* Earlier Incident Agent walkthrough */}
        <div className="demo-row demo-row--reverse">
          <div className="demo-copy">
            <span className="world-index">WALKTHROUGH 02 · INCIDENT AGENT</span>
            <h3 className="demo-heading">{d.title}</h3>
            <p className="demo-desc">{d.text}</p>
            <p className="demo-note">{d.note}</p>
            <a
              className="eco-launch-link"
              href={`https://www.youtube.com/watch?v=${d.youtubeId}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Watch on YouTube</span>
              <ArrowUpRight size={15} aria-hidden="true" />
            </a>
          </div>

          <div className="demo-media-frame">
            <YouTubeDemo id={d.youtubeId} thumb={d.thumb} title={d.title} />
          </div>
        </div>
      </div>
    </section>
  );
}
