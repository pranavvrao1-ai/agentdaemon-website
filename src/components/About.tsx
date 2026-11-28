import { about } from "@/content/site";

export function About() {
  return (
    <section className="section" id="about" aria-labelledby="about-title">
      <div className="wrap">
        <div className="section__head">
          <p className="label">{about.label}</p>
          <div>
            <h2 id="about-title">{about.title}</h2>
            <div className="about__intro">
              <p>{about.intro}</p>
              <p>{about.company}</p>
            </div>
          </div>
        </div>

        <div className="sides">
          {about.sides.map((s) => (
            <figure key={s.product}>
              <figcaption>
                <span className="label">{s.product}</span>
                <span>{s.who}</span>
              </figcaption>
              <blockquote>
                <p>{s.quote}</p>
              </blockquote>
            </figure>
          ))}
        </div>

        <div className="founders">
          {about.founders.map((f) => (
            <article className="founder" key={f.name}>
              <img src={f.photo} width={72} height={72} alt={`Portrait of ${f.name}`} loading="lazy" decoding="async" />
              <div>
                <h3>{f.name}</h3>
                <span className="label">{f.role}</span>
                <p>{f.text}</p>
                <p className="founder__links">
                  {f.links.map((l) => (
                    <a key={l.href} href={l.href} rel="noopener">
                      {l.label}
                    </a>
                  ))}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
