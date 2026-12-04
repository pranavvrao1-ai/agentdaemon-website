import Link from "next/link";
import Image from "next/image";
import { legal, products, site } from "@/content/site";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container footer-inner">
        <div className="footer-brand-col">
          <Link href="/" className="brand-mark">
            <Image
              src="/images/crest.webp"
              alt=""
              width={24}
              height={24}
              className="brand-mark-img"
            />
            <span className="brand-wordmark">
              <span className="brand-name">AGENTDAEMON</span>
            </span>
          </Link>
          <p className="footer-tagline">
            Products for software debugging, hackathon judging, and GATE CSE preparation. Built in{" "}
            {site.location}.
          </p>
        </div>

        <div className="footer-cols">
          <div className="footer-col">
            <span className="footer-col-title">Systems</span>
            {products.map((item) => (
              <a
                key={item.id}
                href={item.storyHref ?? item.href}
                target={item.storyHref ? undefined : "_blank"}
                rel="noopener noreferrer"
              >
                {item.name}
              </a>
            ))}
          </div>

          <div className="footer-col">
            <span className="footer-col-title">Company</span>
            <Link href="/#ecosystem">Ecosystem</Link>
            <Link href="/#demos">Demonstrations</Link>
            <Link href="/about">About</Link>
            <Link href="/#contact">Contact</Link>
          </div>

          <div className="footer-col">
            <span className="footer-col-title">Legal</span>
            <a href={legal[0].privacy} target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </a>
            <a href={legal[0].terms} target="_blank" rel="noopener noreferrer">
              Terms of Service
            </a>
          </div>
        </div>
      </div>

      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} {site.name}. All rights reserved.</span>
        <span>{site.location}</span>
      </div>
    </footer>
  );
}
