"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ChevronDown, Menu, X, ArrowUpRight } from "lucide-react";
import { products, site } from "@/content/site";

export function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProductsOpen(false);
        setMenuOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClickOutside);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClickOutside);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [menuOpen]);

  return (
    <header className={`site-header${scrolled ? " is-scrolled" : ""}`}>
      <div className="container header-inner">
        <Link href="/" className="brand-mark" aria-label={`${site.name} home`}>
          <Image
            src="/images/crest.webp"
            alt=""
            width={28}
            height={28}
            className="brand-mark-img"
            priority
          />
          <span className="brand-wordmark">
            <span className="brand-name">AGENTDAEMON</span>
            <span className="brand-tag">AUTONOMOUS SYSTEMS</span>
          </span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary navigation">
          <Link href="/#overview" className="nav-link">
            Overview
          </Link>
          <Link href="/#ecosystem" className="nav-link">
            Ecosystem
          </Link>

          <div className="nav-dropdown" ref={dropdownRef}>
            <button
              type="button"
              className={`nav-link nav-dropdown-trigger${productsOpen ? " is-open" : ""}`}
              aria-expanded={productsOpen}
              aria-haspopup="true"
              onClick={() => setProductsOpen((v) => !v)}
            >
              <span>Products</span>
              <ChevronDown size={14} className="nav-chevron" aria-hidden="true" />
            </button>

            {productsOpen && (
              <div className="mega-menu" role="menu" aria-label="AgentDaemon Ecosystem">
                <div className="mega-menu-parent">
                  <span className="mega-kicker">Parent Intelligence Platform</span>
                  <div className="mega-parent-row">
                    <strong>{site.name}</strong>
                    <span className="mega-url">agentdaemon.xyz</span>
                  </div>
                  <p>
                    AgentDaemon is the parent company behind three products, including GATE HUB, a
                    standalone study platform for GATE CSE.
                  </p>
                </div>

                <div className="mega-menu-grid">
                  {products.map((item) => (
                    <a
                      key={item.id}
                      href={item.storyHref ?? item.href}
                      target={item.storyHref ? undefined : "_blank"}
                      rel="noopener noreferrer"
                      className="mega-item"
                      role="menuitem"
                      onClick={() => setProductsOpen(false)}
                    >
                      <div className="mega-item-head">
                        <span className="mega-item-name">{item.name}</span>
                        <ArrowUpRight size={14} className="mega-arrow" aria-hidden="true" />
                      </div>
                      <span className="mega-item-desc">{item.description}</span>
                      <span className="mega-item-host">{item.host}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>

          <Link href="/#incident-agent" className="nav-link">
            How it works
          </Link>
          <Link href="/#demos" className="nav-link">
            Demos
          </Link>
          <Link href="/about" className="nav-link">
            About
          </Link>
          <Link href="/#contact" className="nav-link">
            Contact
          </Link>
        </nav>

        <div className="header-actions">
          <Link href="/#products" className="header-cta">
            Explore products
          </Link>

          <button
            type="button"
            className="mobile-menu-btn"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((v) => !v)}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-drawer" role="dialog" aria-label="Mobile navigation">
          <div className="mobile-drawer-inner">
            <div className="mobile-drawer-group">
              <span className="mobile-drawer-label">Navigation</span>
              <Link href="/#overview" onClick={() => setMenuOpen(false)}>
                Overview
              </Link>
              <Link href="/#ecosystem" onClick={() => setMenuOpen(false)}>
                Ecosystem
              </Link>
              <Link href="/#incident-agent" onClick={() => setMenuOpen(false)}>
                How it works
              </Link>
              <Link href="/#demos" onClick={() => setMenuOpen(false)}>
                Demonstrations
              </Link>
              <Link href="/about" onClick={() => setMenuOpen(false)}>
                About
              </Link>
              <Link href="/#contact" onClick={() => setMenuOpen(false)}>
                Contact
              </Link>
            </div>

            <div className="mobile-drawer-group">
              <span className="mobile-drawer-label">Products by AgentDaemon</span>
              {products.map((item) => (
                <a
                  key={item.id}
                  href={item.storyHref ?? item.href}
                  target={item.storyHref ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className="mobile-product-link"
                  onClick={() => setMenuOpen(false)}
                >
                  <div>
                    <strong>{item.name}</strong>
                    <span>{item.description}</span>
                  </div>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
