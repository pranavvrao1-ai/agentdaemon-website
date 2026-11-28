import { hero, products } from "@/content/site";

export function Hero() {
  const list = [products.daemon, products.arbiter];
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="wrap hero__grid">
        <div>
          <p className="label">{hero.eyebrow}</p>
          <h1 id="hero-title">
            {hero.title} <span className="second">{hero.titleSecond}</span>
          </h1>
          <p className="hero__lead">{hero.lead}</p>
        </div>

        <aside className="index" aria-label="Our products">
          <p className="label index__title">Products</p>
          <ul role="list">
            {list.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`}>
                  <span className="index__num" aria-hidden="true">{p.index}</span>
                  <span className="index__name">{p.name}</span>
                  <span className="index__line">{p.oneLine}</span>
                  <span className="index__host">{p.host}</span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
    </section>
  );
}
