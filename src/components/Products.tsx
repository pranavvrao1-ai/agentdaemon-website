import { ArrowUpRight } from "lucide-react";
import { products } from "@/content/site";
import { Picture } from "./Picture";
import { Reveal } from "./Reveal";

export function Products() {
  return (
    <section className="section" id="products" aria-labelledby="products-title">
      <div className="wrap">
        <h2 id="products-title" className="sr-only">Products</h2>

        {products.map((p, i) => (
          <article
            key={p.id}
            id={p.id}
            className={`showcase showcase--${p.accent}${i % 2 ? " showcase--flip" : ""}`}
            aria-labelledby={`${p.id}-name`}
          >
            <Reveal className="showcase__copy">
              <h3 className="showcase__name" id={`${p.id}-name`}>
                <span className="showcase__dot" aria-hidden="true" />
                {p.name}
              </h3>
              <p className="showcase__tagline">{p.tagline}</p>
              <p className="showcase__text">{p.description}</p>
              <div className="showcase__actions">
                <a className={`btn btn--${p.accent}`} href={p.href} rel="noopener">
                  {p.cta}
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <span className="showcase__host">{p.host}</span>
              </div>
            </Reveal>

            <Reveal delay={120}>
              <a href={p.href} rel="noopener" className="frame" aria-label={`${p.cta} (opens ${p.host})`}>
                <div className="frame__inner">
                  <Picture {...p.image} sizes="(min-width: 74rem) 680px, (min-width: 60rem) 56vw, 92vw" />
                </div>
              </a>
            </Reveal>
          </article>
        ))}
      </div>
    </section>
  );
}
