"use client";

import { principles } from "@/content/site";
import { Reveal } from "./Reveal";
import { PrinciplesWorldDynamic } from "./3d/DynamicScenes";

export function Principles() {
  return (
    <section className="section principles principles--3d" aria-labelledby="principles-title">
      <div className="principles__stage" aria-hidden="true">
        <PrinciplesWorldDynamic />
        <div className="principles__scrim" />
      </div>

      <div className="wrap principles__content">
        <Reveal className="section__head">
          <p className="eyebrow">How we think</p>
          <h2 id="principles-title" className="h-lg">{principles.title}</h2>
        </Reveal>
        <ol className="principles__grid" role="list">
          {principles.items.map((p, i) => (
            <Reveal as="li" className="principle principle--3d" key={p.n} delay={i * 90}>
              <span className="principle__n" aria-hidden="true">{p.n}</span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
