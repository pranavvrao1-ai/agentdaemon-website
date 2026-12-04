import Link from "next/link";
import { ArrowDown, ArrowDownRight } from "lucide-react";
import { hero, products, site } from "@/content/site";

export function Hero() {
  return (
    <section className="hero" id="overview" data-chapter="hero" aria-labelledby="hero-title">
      <div className="wrap hero__inner">
        <p className="kicker reveal">
          <span>{site.name}</span>
          <span>Parent platform · {site.location}</span>
        </p>
        <h1 id="hero-title" className="hero__title reveal" style={{ ["--d" as string]: "80ms" }}>
          <span>{hero.title}</span>
          <span>{hero.titleSecond}</span>
        </h1>
        <p className="hero__lead reveal" style={{ ["--d" as string]: "160ms" }}>{hero.lead}</p>
        <div className="hero__actions reveal" style={{ ["--d" as string]: "220ms" }}>
          <Link className="btn btn--light" href={hero.primary.href}>
            {hero.primary.label} <ArrowDown size={16} aria-hidden="true" />
          </Link>
          <Link className="btn btn--line" href={hero.secondary.href}>
            {hero.secondary.label}
          </Link>
        </div>
      </div>

      <nav className="wrap hero__index" aria-label="The three products">
        {products.map((p, i) => (
          <Link key={p.id} href={`#${p.id}`} className={`hero__product acc-${p.accent}`}>
            <span className="mono">0{i + 1}</span>
            <strong>{p.name}</strong>
            <em>{p.tagline}</em>
            <ArrowDownRight size={16} aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </section>
  );
}
