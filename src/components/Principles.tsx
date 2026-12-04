"use client";

import { PrinciplesWorldDynamic } from "@/components/3d/DynamicScenes";
import { principles } from "@/content/site";

export function Principles() {
  return (
    <section id="principles" className="section-band principles-band" aria-labelledby="principles-title">
      <div className="principles-bg-3d" aria-hidden="true">
        <PrinciplesWorldDynamic />
      </div>

      <div className="container principles-inner">
        <div className="chapter-header">
          <span className="chapter-code">04 // ENGINEERING PRINCIPLES</span>
          <h2 id="principles-title" className="section-title">
            {principles.title}
          </h2>
        </div>

        <div className="principles-list">
          {principles.items.map((item) => (
            <article key={item.title} className="principle-item">
              <span className="principle-num">{item.n}</span>
              <h3 className="principle-heading">{item.title}</h3>
              <p className="principle-body">{item.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
