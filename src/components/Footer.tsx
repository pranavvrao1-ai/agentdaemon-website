import { legal, products, site } from "@/content/site";

export function Footer() {
  return (
    <footer className="footer footer--flagship">
      <div className="wrap">
        <div className="footer__top">
          <div className="footer__brand">
            <a className="brand" href="/" aria-label={`${site.name}, home`}>
              <img src="/images/crest.webp" width={26} height={26} alt="" loading="lazy" />
              <span>{site.name}</span>
            </a>
            <p>{site.location}</p>
          </div>
          <nav aria-labelledby="f-products">
            <h2 id="f-products">Products</h2>
            <ul role="list">
              <li><a href="/#ecosystem">AgentDaemon</a></li>
              {products.map((p) => (
                <li key={p.id}><a href={p.href} rel="noopener">{p.name}</a></li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="f-company">
            <h2 id="f-company">Company</h2>
            <ul role="list">
              <li><a href="/about">About</a></li>
              <li><a href="/#demos">Demos</a></li>
              <li><a href="/#contact">Contact</a></li>
            </ul>
          </nav>
          <nav aria-labelledby="f-legal" className="footer__legal">
            <h2 id="f-legal">Legal</h2>
            <ul role="list">
              {legal.map((l) => (
                <li key={l.product}>
                  <span>{l.product}</span>
                  <a href={l.privacy} rel="noopener" aria-label={`${l.product} privacy policy`}>Privacy</a>·
                  <a href={l.terms} rel="noopener" aria-label={`${l.product} terms of service`}>Terms</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="footer__base footer__base--flagship">
          <p>© 2026 {site.name}</p>
          <p className="footer__coords">{site.location} · Autonomous Systems</p>
        </div>
      </div>
    </footer>
  );
}
