import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { EcosystemSection } from "@/components/EcosystemSection";
import { Products } from "@/components/Products";
import { Demos } from "@/components/Demos";
import { Principles } from "@/components/Principles";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { FieldStage } from "@/components/field/FieldStage";
import { ChapterRail } from "@/components/ChapterRail";
import { RevealObserver } from "@/components/RevealObserver";
import { products, site } from "@/content/site";

// Structured data: the parent company, its products and StratScope, with facts from their current sources.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  logo: `${site.url}/apple-touch-icon.png`,
  email: site.email,
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
  owns: products.map((p) =>
    p.kind === "publication"
      ? { "@type": "Periodical", name: p.name, url: p.href, description: p.oneLine }
      : {
          "@type": "SoftwareApplication",
          name: p.name,
          url: p.href,
          description: p.oneLine,
          applicationCategory: p.id === "gatehub" ? "EducationalApplication" : "DeveloperApplication",
        },
  ),
};

export default function Home() {
  return (
    <div className="ad-site">
      <a className="skip" href="#main">Skip to content</a>
      <FieldStage start="hero" />
      <Header />
      <ChapterRail />
      <main id="main">
        <Hero />
        <EcosystemSection />
        <Products />
        <Demos />
        <Principles />
        <Contact />
      </main>
      <Footer />
      <RevealObserver />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </div>
  );
}
