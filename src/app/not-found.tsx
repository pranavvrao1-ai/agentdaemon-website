import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { FieldStage } from "@/components/field/FieldStage";
import { productLink, products } from "@/content/site";

export const metadata: Metadata = { title: "Page not found — AgentDaemon", robots: { index: false } };

export default function NotFound() {
  return (
    <div className="ad-site">
      <FieldStage start="quiet" />
      <Header />
      <main id="main" className="wrap nf" data-chapter="quiet">
        <p className="kicker">
          <span>404</span>
          <span>Page not found</span>
        </p>
        <h1>This page is not here.</h1>
        <p>
          Looking for a product?{" "}
          {products.map((p, i) => (
            <span key={p.id}>
              <a href={productLink(p)}>{p.name}</a>
              {i < products.length - 2 ? ", " : i === products.length - 2 ? " and " : ""}
            </span>
          ))}{" "}
          each have their own site.
        </p>
        <p>
          <Link className="btn btn--light" href="/">Back to AgentDaemon</Link>
        </p>
      </main>
      <Footer />
    </div>
  );
}
