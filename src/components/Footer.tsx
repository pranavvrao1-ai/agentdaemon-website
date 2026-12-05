import Link from "next/link";
import { legal, productLink, products, site } from "@/content/site";

export function Footer() {
  return (
    <footer className="ft" data-chapter="quiet">
      <div className="wrap">
        <p className="ft__word" aria-hidden="true">{site.name}</p>
        <div className="ft__grid">
          <div className="ft__brand">
            <Link className="hd__brand" href="/" aria-label={`${site.name}, home`}>
              <img src="/images/crest.webp" width={24} height={24} alt="" />
              <span>{site.name}</span>
            </Link>
            <p>Products for software reliability, hackathon judging and GATE CSE preparation, and StratScope, an independent defence technology publication. Built in {site.location}.</p>
          </div>
          <nav aria-labelledby="ft-products">
            <h2 id="ft-products" className="mono">Products</h2>
            <ul role="list">
              {products.map((p) => (
                <li key={p.id}>
                  <a href={productLink(p)} target="_blank" rel="noopener noreferrer">{p.name}</a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="ft-company">
            <h2 id="ft-company" className="mono">Company</h2>
            <ul role="list">
              <li><Link href="/#ecosystem">Ecosystem</Link></li>
              <li><Link href="/#demos">Demonstrations</Link></li>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/#contact">Contact</Link></li>
              <li><a href={`mailto:${site.email}`}>{site.email}</a></li>
            </ul>
          </nav>
          <nav aria-labelledby="ft-legal">
            <h2 id="ft-legal" className="mono">Legal</h2>
            <ul role="list">
              {legal.map((l) => (
                <li key={l.product} className="ft__legal">
                  <span>{l.product}</span>
                  <a href={l.privacy} target="_blank" rel="noopener noreferrer" aria-label={`${l.product} privacy policy`}>Privacy</a>
                  <a href={l.terms} target="_blank" rel="noopener noreferrer" aria-label={`${l.product} terms of service`}>Terms</a>
                </li>
              ))}
              <li className="ft__legal">
                <span>GATE HUB</span>
                <Link href="/#gatehub">Your study data</Link>
              </li>
            </ul>
          </nav>
        </div>
        <div className="ft__base">
          <span>© {new Date().getFullYear()} {site.name}</span>
          <span>{site.location}</span>
        </div>
      </div>
    </footer>
  );
}
