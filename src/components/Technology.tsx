import { technology as t, products } from "@/content/site";

export function Technology() {
  return (
    <section className="section tech" id="technology" aria-labelledby="tech-title">
      <div className="wrap">
        <div className="section__head">
          <p className="label">{t.label}</p>
          <div>
            <h2 id="tech-title">{t.title}</h2>
            <p>{t.intro}</p>
          </div>
        </div>

        <div className="tech__block">
          <div className="tech__blockhead">
            <h3>{products.daemon.name}</h3>
            <p>{t.daemon.summary}</p>
          </div>
          <ol className="lanes">
            {t.daemon.lanes.map((lane, i) => (
              <li className="lane" key={lane.name}>
                <div>
                  <h4>{lane.name}</h4>
                  <p className="lane__note">{i < 2 ? "Entry point" : "When either one finds a problem"}</p>
                </div>
                <div>
                  <p className="lane__text">{lane.text}</p>
                  <ol className={i === 1 ? "track track--alert" : "track"} aria-label={`${lane.name}, in order`}>
                    {lane.stations.map((s) => (
                      <li key={s}>{s}</li>
                    ))}
                  </ol>
                  <p className="lane__result">{lane.result}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="facts">
            <h4 className="label">Languages</h4>
            <div>
              <ul className="facts__langs" role="list">
                {t.daemon.languages.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
              <p>{t.daemon.sandbox}</p>
            </div>
          </div>
        </div>

        <div className="tech__block">
          <div className="tech__blockhead">
            <h3>{products.arbiter.name}</h3>
            <p>{t.arbiter.summary}</p>
          </div>
          <ol className="phases">
            {t.arbiter.phases.map((p) => (
              <li className="phase" key={p.when}>
                <h4>{p.when}</h4>
                <p>{p.text}</p>
              </li>
            ))}
          </ol>
          <p className="scoring">
            <span className="label">Scoring</span>
            <span>{t.arbiter.scoring}</span>
          </p>
        </div>
      </div>
    </section>
  );
}
