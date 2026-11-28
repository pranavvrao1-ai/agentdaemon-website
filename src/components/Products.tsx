import { products } from "@/content/site";
import { Picture } from "./Picture";
import { External } from "./External";

const sizes = "(min-width: 76rem) 640px, (min-width: 64rem) 55vw, 92vw";

export function Products() {
  const d = products.daemon;
  const a = products.arbiter;
  return (
    <section className="section" id="products" aria-labelledby="products-title">
      <div className="wrap">
        <div className="section__head">
          <p className="label">Products</p>
          <div>
            <h2 id="products-title">Two products, each with its own job.</h2>
          </div>
        </div>

        <div className="products">
          {/* 01 — Agent Daemon (the push-guard product), in its own obsidian and crimson */}
          <article className="plate plate--daemon" id={d.id} aria-labelledby={`${d.id}-name`}>
            <div className="plate__grid">
              <div>
                <div className="plate__top">
                  <span className="plate__index" aria-hidden="true">{d.index}</span>
                  <h3 className="plate__name" id={`${d.id}-name`}>{d.name}</h3>
                  <span className="plate__audience">{d.audience}</span>
                </div>
                <p className="plate__statement">{d.statement}</p>
                <p className="plate__body">{d.body}</p>
                <p className="plate__aside">{d.aside}</p>

                <div className="modes">
                  <p className="modes__names" aria-label="Modes">
                    {d.modes.names.map((m) => (
                      <span key={m}>{m}</span>
                    ))}
                  </p>
                  <p>{d.modes.text}</p>
                </div>

                <div className="plate__actions">
                  <External className="btn" href={d.href}>Visit {d.name}</External>
                  {d.links.map((l) => (
                    <a key={l.href} className="textlink" href={l.href} rel="noopener">{l.label}</a>
                  ))}
                </div>
              </div>

              <div className="plate__media">
                <figure className="figure">
                  <div className="figure__frame">
                    <Picture {...d.image} sizes={sizes} />
                  </div>
                  <figcaption>{d.image.caption}</figcaption>
                </figure>
                <ol className="steps" aria-label={`How ${d.name} works`}>
                  {d.steps.map((s) => (
                    <li key={s.title}>
                      <h4>{s.title}</h4>
                      <p>{s.text}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          </article>

          {/* 02 — Arbiter, in its own paper and wine */}
          <article className="plate plate--arbiter" id={a.id} aria-labelledby={`${a.id}-name`}>
            <div className="plate__grid">
              <div>
                <div className="plate__top">
                  <span className="plate__index" aria-hidden="true">{a.index}</span>
                  <h3 className="plate__name" id={`${a.id}-name`}>{a.name}</h3>
                  <span className="plate__audience">{a.audience}</span>
                </div>
                <p className="plate__credit">{a.credit}</p>
                <p className="plate__statement">{a.statement}</p>
                <p className="plate__body">{a.body}</p>
                <div className="plate__actions">
                  <External className="btn" href={a.href}>Visit {a.name}</External>
                  {a.links.map((l) => (
                    <a key={l.href} className="textlink" href={l.href} rel="noopener">{l.label}</a>
                  ))}
                </div>
              </div>

              <div className="plate__media">
                <figure className="figure">
                  <div className="figure__frame">
                    <Picture {...a.image} sizes={sizes} />
                  </div>
                  <figcaption>{a.image.caption}</figcaption>
                </figure>
              </div>
            </div>

            <div className="principle">
              <p className="principle__quote">{a.principle}</p>
              <dl className="fair">
                {a.fairness.map((f) => (
                  <div key={f.title}>
                    <dt>{f.title}</dt>
                    <dd>{f.text}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
