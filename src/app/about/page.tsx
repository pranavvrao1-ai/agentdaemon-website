import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AboutSculptureDynamic } from "@/components/3d/DynamicScenes";
import { aboutPage, site } from "@/content/site";

export const metadata: Metadata = {
  title: `About — ${site.name}`,
  description: aboutPage.intro,
};

export default function AboutPage() {
  return (
    <>
      <Header />
      <main id="main" className="about-page">
        <section className="about-hero">
          <div className="about-hero-3d" aria-hidden="true">
            <AboutSculptureDynamic />
          </div>

          <div className="container about-hero-inner">
            <span className="chapter-code">THE BUILDERS // AGENTDAEMON</span>
            <h1 className="about-title">{aboutPage.title}</h1>
            <p className="about-intro">{aboutPage.intro}</p>
          </div>
        </section>

        <section className="section-band about-founders-band">
          <div className="container">
            <div className="founders-grid">
              {aboutPage.founders.map((founder, idx) => (
                <article key={founder.name} className="founder-profile">
                  <div className="founder-media">
                    <Image
                      src={founder.photo}
                      alt={`${founder.name} — ${founder.role}`}
                      width={520}
                      height={620}
                      className="founder-photo"
                      priority={idx === 0}
                    />
                    <span className="founder-index">{String(idx + 1).padStart(2, "0")}</span>
                  </div>

                  <div className="founder-body">
                    <span className="founder-role">{founder.role}</span>
                    <h2 className="founder-name">{founder.name}</h2>

                    <div className="founder-bio">
                      {founder.bio.map((paragraph, pIdx) => (
                        <p key={pIdx}>{paragraph}</p>
                      ))}
                    </div>

                    <div className="founder-links">
                      {founder.links.map((link) => {
                        const isExternal = link.href.startsWith("http");
                        return (
                          <a
                            key={link.label}
                            href={link.href}
                            target={isExternal ? "_blank" : undefined}
                            rel={isExternal ? "noopener noreferrer" : undefined}
                            className="founder-link"
                          >
                            <span>{link.label}</span>
                            <ArrowUpRight size={14} aria-hidden="true" />
                          </a>
                        );
                      })}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="section-band about-mission-band">
          <div className="container about-mission-inner">
            <div className="about-mission-copy">
              <span className="chapter-code">ABOUT // THREE PRODUCTS</span>
              <h2 className="section-title">{aboutPage.mission.title}</h2>
              <p className="section-lead">{aboutPage.mission.text}</p>
            </div>

            <div className="about-mission-actions">
              {aboutPage.actions.map((act, idx) => (
                <a
                  key={act.label}
                  href={act.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={idx === 0 ? "btn-primary" : "btn-ghost"}
                >
                  <span>{act.label}</span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ))}
              <Link href="/" className="btn-ghost">
                <span>Back to AgentDaemon</span>
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
