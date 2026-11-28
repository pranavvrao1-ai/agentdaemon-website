import { principles } from "@/content/site";
import { Reveal } from "./Reveal";

export function Principles() {
  return (
    <section className="section principles" aria-labelledby="principles-title">
      <div className="wrap">
        <Reveal className="section__head">
          <p className="eyebrow">How we think</p>
          <h2 id="principles-title" className="h-lg">{principles.title}</h2>
        </Reveal>
        <ol className="principles__grid" role="list">
          {principles.items.map((p, i) => (
            <Reveal as="li" className="principle" key={p.n} delay={i * 90}>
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
