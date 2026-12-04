import { principles } from "@/content/site";

export function Principles() {
  return (
    <section id="principles" className="chapter chapter--wide" data-chapter="quiet" aria-labelledby="principles-title">
      <div className="wrap">
        <p className="kicker reveal">
          <span>06</span>
          <span>How we think</span>
        </p>
        <h2 id="principles-title" className="h-xl principles__title reveal">{principles.title}</h2>
        <ol className="principles" role="list">
          {principles.items.map((item, i) => (
            <li key={item.title} className="principle reveal" style={{ ["--d" as string]: `${i * 90}ms` }}>
              <span className="mono">{item.n}</span>
              <h3>{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
