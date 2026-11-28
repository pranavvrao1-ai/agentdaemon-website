import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Products } from "@/components/Products";
import { About } from "@/components/About";
import { Technology } from "@/components/Technology";
import { Contact } from "@/components/Contact";
import { Footer } from "@/components/Footer";
import { products, site } from "@/content/site";

// Structured data: the organisation and its two products, with only facts from the sources.
const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: site.name,
  url: site.url,
  logo: `${site.url}/apple-touch-icon.png`,
  email: site.email,
  address: { "@type": "PostalAddress", addressLocality: "Bengaluru", addressCountry: "IN" },
  owns: [products.daemon, products.arbiter].map((p) => ({
    "@type": "SoftwareApplication",
    name: p.name,
    url: p.href,
    description: p.oneLine,
    applicationCategory: "DeveloperApplication",
  })),
};

export default function Home() {
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <Products />
        <About />
        <Technology />
        <Contact />
      </main>
      <Footer />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
