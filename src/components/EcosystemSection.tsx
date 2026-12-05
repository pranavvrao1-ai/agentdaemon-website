"use client";

import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { chapterContent, productLink, products, site } from "@/content/site";
import { fieldStore } from "@/components/field/fieldStore";

export function EcosystemSection() {
  const c = chapterContent.ecosystem;
  return (
    <section id="ecosystem" className="chapter chapter--right" data-chapter="ecosystem" aria-labelledby="eco-title">
      <div className="wrap chapter__inner">
        <div className="chapter__copy">
          <p className="kicker reveal">
            <span>01</span>
            <span>The ecosystem</span>
          </p>
          <h2 id="eco-title" className="h-xl reveal">{c.title}</h2>
          <p className="lead reveal">{c.text}</p>

          <ol className="eco" role="list" onPointerLeave={() => fieldStore.set({ highlight: 0 })}>
            <li className="eco__parent reveal">
              <span className="mono">Core</span>
              <strong>{site.name}</strong>
              <span>Builds and runs the products · {site.location}</span>
            </li>
            {products.map((p, i) => (
              <li
                key={p.id}
                className={`eco__item acc-${p.accent} reveal`}
                style={{ ["--d" as string]: `${80 * (i + 1)}ms` }}
                onPointerEnter={() => fieldStore.set({ highlight: i + 1 })}
                onFocus={() => fieldStore.set({ highlight: i + 1 })}
                onBlur={() => fieldStore.set({ highlight: 0 })}
              >
                <span className="mono">0{i + 1}</span>
                <div>
                  <strong>{p.name}</strong>
                  <em>{p.tagline}</em>
                  <p>{p.oneLine}</p>
                </div>
                <div className="eco__links">
                  <Link href={`#${p.id}`} aria-label={`${p.name}: see the chapter`}>
                    <ArrowDownRight size={18} aria-hidden="true" />
                  </Link>
                  <a href={productLink(p)} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name}`}>
                    <ArrowUpRight size={18} aria-hidden="true" />
                  </a>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
