import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FieldStage } from "@/components/field/FieldStage";
import { RevealObserver } from "@/components/RevealObserver";
import { aboutPage, site } from "@/content/site";

export const metadata: Metadata = {
  title: `About — ${site.name}`,
  description: aboutPage.intro,
  alternates: { canonical: "/about" },
  openGraph: { title: `About — ${site.name}`, description: aboutPage.intro, url: `${site.url}/about` },
};

export default function AboutPage() {
  return (
    <div className="ad-site">
      <a className="skip" href="#main">Skip to content</a>
      <FieldStage start="ecosystem" />
      <Header />
      <main id="main">
        <section className="about-hero" data-chapter="ecosystem" aria-labelledby="about-title">
          <div className="wrap">
            <p className="kicker reveal">
              <span>{aboutPage.eyebrow}</span>
              <span>{site.name} · {site.location}</span>
            </p>
            {/* same words as before; the hyphen in "Co-Founders" just should not break across lines */}
            <h1 id="about-title" className="reveal">{aboutPage.title.replace("Co-", "Co‑")}</h1>
            <p className="lead reveal">{aboutPage.intro}</p>
          </div>
        </section>

        <section className="wrap founders" data-chapter="quiet" aria-label="Co-founders">
          {aboutPage.founders.map((f, i) => (
            <article key={f.name} className="founder reveal">
              <div className="founder__photo">
                <img src={f.photo} width={480} height={480} alt={`Portrait of ${f.name}`} loading={i ? "lazy" : "eager"} decoding="async" />
                <span className="mono">0{i + 1}</span>
              </div>
              <div>
                <p className="mono founder__role">{f.role}</p>
                <h2>{f.name}</h2>
                <div className="founder__bio">
                  {f.bio.map((p) => (
                    <p key={p.slice(0, 32)}>{p}</p>
                  ))}
                </div>
                <p className="founder__links">
                  {f.links.map((l) => {
                    const external = l.href.startsWith("http");
                    return (
                      <a key={l.label} href={l.href} aria-label={`${f.name}: ${l.label}`} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
                        {l.label} <ArrowUpRight size={14} aria-hidden="true" />
                      </a>
                    );
                  })}
                </p>
              </div>
            </article>
          ))}
        </section>

        <section className="mission" data-chapter="quiet" aria-labelledby="mission-title">
          <div className="wrap">
            <p className="kicker reveal">
              <span>{aboutPage.mission.title}</span>
              <span>Three products</span>
            </p>
            <h2 id="mission-title" className="sr-only">{aboutPage.mission.title}</h2>
            <p className="mission__text reveal">{aboutPage.mission.text}</p>
            <div className="hero__actions reveal">
              <Link className="btn btn--light" href="/#ecosystem">Explore the products</Link>
              {aboutPage.actions.map((a) => (
                <a key={a.label} className="btn btn--line" href={a.href} target="_blank" rel="noopener noreferrer">
                  {a.label} <ArrowUpRight size={15} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />
      <RevealObserver />
    </div>
  );
}
