import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Reveal } from "@/components/Reveal";
import { AboutSculptureDynamic } from "@/components/3d/DynamicScenes";
import { aboutPage as a } from "@/content/site";

export const metadata: Metadata = {
  title: "About Us & Co-Founders — Agent Daemon",
  description: a.intro,
  alternates: { canonical: "/about" },
  openGraph: { title: "About Us & Co-Founders — Agent Daemon", description: a.intro, url: "https://agentdaemon.xyz/about" },
};

export default function AboutPage() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <section className="page-hero page-hero--3d">
          <div className="about__stage" aria-hidden="true">
            <AboutSculptureDynamic />
            <div className="about__scrim" />
          </div>
          <Reveal className="wrap page-hero__inner">
            <p className="eyebrow">{a.eyebrow}</p>
            <h1 className="h-xl">{a.title}</h1>
            <p className="lead">{a.intro}</p>
          </Reveal>
        </section>

        <section className="section founders-page" aria-label="Co-founders">
          <div className="wrap">
            {a.founders.map((f, i) => (
              <Reveal as="article" className={`founder founder--3d${i % 2 ? " founder--flip" : ""}`} key={f.name}>
                <div className="founder__photo">
                  <img src={f.photo} width={480} height={480} alt={`Portrait of ${f.name}`} loading={i ? "lazy" : "eager"} decoding="async" />
                </div>
                <div className="founder__body">
                  <h2>{f.name}</h2>
                  <p className="founder__role">{f.role}</p>
                  {f.bio.map((p) => (
                    <p className="founder__bio" key={p.slice(0, 24)}>{p}</p>
                  ))}
                  <p className="founder__links">
                    {f.links.map((l) => (
                      <a key={l.label} href={l.href} rel="noopener" aria-label={`${f.name}: ${l.label}`}>
                        {l.label}
                        <ArrowUpRight size={13} aria-hidden="true" />
                      </a>
                    ))}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="section mission" aria-labelledby="mission-title">
          <Reveal className="wrap mission__inner">
            <p className="eyebrow">{a.mission.title}</p>
            <h2 id="mission-title" className="sr-only">{a.mission.title}</h2>
            <p className="mission__text">{a.mission.text}</p>
            <div className="hero__actions">
              <a className="btn btn--primary" href={a.actions[0].href} rel="noopener">
                {a.actions[0].label}
                <ArrowUpRight size={16} aria-hidden="true" />
              </a>
              <a className="btn btn--ghost" href={a.actions[1].href} rel="noopener">{a.actions[1].label}</a>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}
