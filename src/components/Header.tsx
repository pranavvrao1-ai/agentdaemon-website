"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { nav, products, site } from "@/content/site";

const ECOSYSTEM_MENU = [
  {
    name: "AgentDaemon",
    desc: "Parent platform & autonomous engineering studio",
    href: "/#ecosystem",
    host: "agentdaemon.xyz",
    external: false,
  },
  {
    name: "Incident Agent",
    desc: products[0].tagline,
    href: products[0].href,
    host: products[0].host,
    external: true,
  },
  {
    name: "Arbiter",
    desc: products[1].tagline,
    href: products[1].href,
    host: products[1].host,
    external: true,
  },
];

export function Header() {
  const [open, setOpen] = useState(false);
  const [productsOpen, setProductsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        setProductsOpen(false);
      }
    };
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setProductsOpen(false);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onOutside);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onOutside);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia("(min-width: 48.01rem)");
    const onWide = () => mq.matches && setOpen(false);
    mq.addEventListener("change", onWide);
    return () => mq.removeEventListener("change", onWide);
  }, [open]);

  const close = () => {
    setOpen(false);
    setProductsOpen(false);
  };

  return (
    <header className="header" data-scrolled={scrolled} data-open={open}>
      <div className="wrap header__bar">
        <a className="brand" href="/" aria-label={`${site.name}, home`}>
          <img src="/images/crest.webp" width={26} height={26} alt="" />
          <span>{site.name}</span>
        </a>

        <nav className="nav" aria-label="Main">
          <div className="nav__dropdown" ref={dropdownRef}>
            <button
              type="button"
              className="nav__link nav__trigger"
              aria-expanded={productsOpen}
              onClick={() => setProductsOpen((v) => !v)}
            >
              Products
              <ChevronDown
                size={14}
                aria-hidden="true"
                style={{
                  transform: productsOpen ? "rotate(180deg)" : "none",
                  transition: "transform 0.18s ease",
                }}
              />
            </button>
            {productsOpen && (
              <div className="nav__mega" role="menu" aria-label="AgentDaemon Products">
                {ECOSYSTEM_MENU.map((item) => (
                  <a
                    key={item.name}
                    href={item.href}
                    rel={item.external ? "noopener" : undefined}
                    className="nav__mega-item"
                    role="menuitem"
                    onClick={close}
                  >
                    <div>
                      <div className="nav__mega-title">
                        {item.name}
                        {item.external && <ArrowUpRight size={13} aria-hidden="true" />}
                      </div>
                      <div className="nav__mega-desc">{item.desc}</div>
                    </div>
                    <span className="nav__mega-host">{item.host}</span>
                  </a>
                ))}
              </div>
            )}
          </div>

          {nav
            .filter((item) => item.label !== "Products")
            .map((item) => (
              <a key={item.href} className="nav__link" href={item.href}>
                {item.label}
              </a>
            ))}
          <a className="btn btn--ghost btn--sm" href="/#products">
            Explore products
          </a>
        </nav>

        <button
          type="button"
          className="burger"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>

      <div className="mobile wrap" id={menuId} data-open={open} hidden={!open}>
        <nav aria-label="Main, mobile">
          <ul role="list">
            {nav.map((item) => (
              <li key={item.href}>
                <a href={item.href} onClick={close}>
                  {item.label}
                  <ArrowRight size={18} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <a className="btn btn--primary" href="/#products" onClick={close}>
            Explore products
          </a>
        </nav>
      </div>
    </header>
  );
}
