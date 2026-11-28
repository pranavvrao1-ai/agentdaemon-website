import { legal, products, site } from "@/content/site";

export function Footer() {
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer__grid">
          <div className="footer__about">
            <a className="brand" href="#top" aria-label={`${site.name}, back to top`}>
              <img src="/images/crest.webp" width={28} height={28} alt="" loading="lazy" />
              <span>{site.name}</span>
            </a>
            <p>{site.shortDescription}</p>
          </div>
          <nav aria-labelledby="f-products">
            <h2 id="f-products">Products</h2>
            <ul role="list">
              <li><a href={products.daemon.href}>{products.daemon.name}</a></li>
              <li><a href={products.arbiter.href}>{products.arbiter.name}</a></li>
            </ul>
          </nav>
          <nav aria-labelledby="f-company">
            <h2 id="f-company">Company</h2>
            <ul role="list">
              <li><a href="#about">About</a></li>
              <li><a href="#technology">Technology</a></li>
              <li><a href="#contact">Contact</a></li>
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            </ul>
          </nav>
          <nav aria-labelledby="f-legal">
            <h2 id="f-legal">Legal</h2>
            <ul role="list">
              {legal.map((l) => (
                <li key={l.href}><a href={l.href}>{l.label}</a></li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="footer__base">
          <p>© 2026 {site.name} · {site.location}</p>
          <p>
            {products.arbiter.name}: {products.arbiter.credit}
          </p>
        </div>
      </div>
    </footer>
  );
}
