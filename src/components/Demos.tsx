import { ArrowUpRight } from "lucide-react";
import { demos } from "@/content/site";
import { DemoVideo } from "./DemoVideo";
import { YouTubeDemo } from "./YouTubeDemo";
import { Picture } from "./Picture";
import { Reveal } from "./Reveal";

export function Demos() {
  const a = demos.arbiter;
  const d = demos.daemon;
  return (
    <section className="section demos" id="demos" aria-labelledby="demos-title">
      <div className="wrap">
        <Reveal className="section__head">
          <p className="eyebrow">Demos</p>
          <h2 id="demos-title" className="h-lg">{demos.title}</h2>
          <p className="lead" style={{ marginTop: "1rem" }}>{demos.text}</p>
        </Reveal>

        {/* Arbiter: the one-minute product recording */}
        <div className="demo demo--wine">
          <Reveal className="demo__copy">
            <h3 className="showcase__name"><span className="showcase__dot" aria-hidden="true" />{a.title}</h3>
            <p className="demo__text">{a.text}</p>
            <a className="textlink" href={a.fallback} rel="noopener">
              Open on Arbiter <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </Reveal>
          <Reveal delay={100}>
            <div className="frame">
              <div className="frame__inner">
                <DemoVideo src={a.video} poster={a.poster} label={a.title} fallback={a.fallback} />
              </div>
            </div>
          </Reveal>
        </div>

        {/* frames from the same recording */}
        <Reveal>
          <ul className="screens" role="list" aria-label="Screens from the Arbiter demo" tabIndex={0}>
            {a.screens.map((s, i) => (
              <li className="screen" key={s.src}>
                <div className="screen__img">
                  <Picture src={s.src} width={1280} height={600} alt={`Arbiter, ${s.title.toLowerCase()}: ${s.caption}`} sizes="(min-width: 60rem) 420px, 80vw" />
                </div>
                <p className="screen__caption">
                  <span>{String(i + 1).padStart(2, "0")} · {s.title}</span>
                  {s.caption}
                </p>
              </li>
            ))}
          </ul>
        </Reveal>

        {/* Agent Daemon: the walkthrough from its Help Centre */}
        <div className="demo demo--crimson demo--flip">
          <Reveal className="demo__copy">
            <h3 className="showcase__name"><span className="showcase__dot" aria-hidden="true" />{d.title}</h3>
            <p className="demo__text">{d.text}</p>
            <p className="demo__note">{d.note}</p>
            <a className="textlink" href={`https://www.youtube.com/watch?v=${d.youtubeId}`} rel="noopener">
              Watch on YouTube <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </Reveal>
          <Reveal delay={100}>
            <div className="frame">
              <div className="frame__inner">
                <YouTubeDemo id={d.youtubeId} thumb={d.thumb} title={d.title} />
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
