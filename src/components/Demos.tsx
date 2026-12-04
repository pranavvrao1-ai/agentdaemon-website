import { ArrowUpRight } from "lucide-react";
import { chapterContent, demos, products } from "@/content/site";
import { YouTubeDemo } from "./YouTubeDemo";
import { Picture } from "./Picture";

export function Demos() {
  const d = demos.daemon;
  const [, arbiter, gatehub] = products;
  return (
    <section id="demos" className="chapter chapter--wide" data-chapter="quiet" aria-labelledby="demos-title">
      <div className="wrap">
        <p className="kicker reveal">
          <span>05</span>
          <span>Demonstrations</span>
        </p>
        <h2 id="demos-title" className="h-xl reveal">Watch them work.</h2>

        <div className="demos">
          <figure className="demos__main reveal acc-crimson">
            <div className="frame">
              <YouTubeDemo id={d.youtubeId} thumb={d.thumb} title={d.title} />
            </div>
            <figcaption>
              <strong>{d.title}</strong>
              <span>{d.text}</span>
              <span className="muted">{d.note}</span>
            </figcaption>
          </figure>

          <div className="demos__side">
            {/* The old Arbiter recording showed its previous design; this still of the new home links to the live
                demo until the team sends a new recording. */}
            <a className="demos__card reveal acc-wine" href={chapterContent.arbiter.demoHref} target="_blank" rel="noopener noreferrer">
              <div className="frame">
                <Picture src="/images/products/arbiter-home-current" width={1440} height={900} alt="Arbiter's current home page" sizes="(min-width: 64rem) 420px, 90vw" />
              </div>
              <span className="demos__title">
                <strong>{arbiter.name} live demo</strong> <ArrowUpRight size={16} aria-hidden="true" />
              </span>
              <span className="muted">Try the judging room on arbiter.agentdaemon.xyz.</span>
            </a>
            <a className="demos__card reveal acc-gold" href={chapterContent.gatehub.guideHref} target="_blank" rel="noopener noreferrer">
              <div className="frame">
                <Picture src="/images/screens/gatehub-curriculum" width={1440} height={900} alt="GATE HUB's curriculum view" sizes="(min-width: 64rem) 420px, 90vw" />
              </div>
              <span className="demos__title">
                <strong>{gatehub.name} guided tour</strong> <ArrowUpRight size={16} aria-hidden="true" />
              </span>
              <span className="muted">A ten-step illustrated guide inside the app.</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
