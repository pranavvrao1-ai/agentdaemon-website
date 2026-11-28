import { ArrowUpRight } from "lucide-react";
import { about } from "@/content/site";
import { Reveal } from "./Reveal";

export function About() {
  return (
    <section className="section about" id="about" aria-labelledby="about-title">
      <div className="wrap about__grid">
        <Reveal>
          <p className="eyebrow">About</p>
          <h2 id="about-title" className="h-lg" style={{ marginTop: "1rem" }}>{about.title}</h2>
          <p className="lead">{about.text}</p>
        </Reveal>

        <ul className="people" role="list" aria-label="Founders">
          {about.founders.map((f, i) => (
            <Reveal as="li" className="person" key={f.name} delay={i * 100}>
              <img src={f.photo} width={72} height={72} alt={`Portrait of ${f.name}`} loading="lazy" decoding="async" />
              <div>
                <h3>{f.name}</h3>
                <p className="person__role">{f.role}</p>
                <p className="person__links">
                  {f.links.map((l) => (
                    <a key={l.href} href={l.href} rel="noopener" aria-label={`${f.name} on ${l.label}`}>
                      {l.label}
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </a>
                  ))}
                </p>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
