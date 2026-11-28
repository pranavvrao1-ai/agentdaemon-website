import { ArrowDownRight } from "lucide-react";
import { hero, products } from "@/content/site";
import { Picture } from "./Picture";
import { Reveal } from "./Reveal";

export function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap">
        <Reveal className="hero__copy">
          <h1 id="hero-title" className="h-xl">
            <span>{hero.title}</span> <span>{hero.titleSecond}</span>
          </h1>
          <p className="lead">{hero.lead}</p>
          <div className="hero__actions">
            <a className="btn btn--primary" href={hero.primary.href}>{hero.primary.label}</a>
            <a className="btn btn--ghost" href={hero.secondary.href}>{hero.secondary.label}</a>
          </div>
        </Reveal>

        <ul className="tiles" role="list" aria-label="Our products">
          {products.map((p, i) => (
            <Reveal as="li" key={p.id} delay={120 + i * 100}>
              <a className={`tile tile--${p.accent}`} href={`#${p.id}`}>
                <div className="tile__head">
                  <div>
                    <p className="tile__name">{p.name}</p>
                    <p className="tile__tagline">{p.tagline}</p>
                  </div>
                  <ArrowDownRight className="tile__arrow" size={20} aria-hidden="true" />
                </div>
                <div className="tile__media">
                  <Picture {...p.image} alt="" sizes="(min-width: 48rem) 560px, 92vw" priority />
                </div>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
