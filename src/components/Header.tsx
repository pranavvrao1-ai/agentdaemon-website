"use client";

import { useEffect, useId, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { nav, site } from "@/content/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuId = useId();

  // a background appears once the page has scrolled, so the hero stays clean
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const mq = window.matchMedia("(min-width: 48.01rem)");
    const onWide = () => mq.matches && setOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onWide);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <header className="header" data-scrolled={scrolled} data-open={open}>
      <div className="wrap header__bar">
        <a className="brand" href="#top" aria-label={`${site.name}, home`}>
          <img src="/images/crest.webp" width={26} height={26} alt="" />
          <span>{site.name}</span>
        </a>

        <nav className="nav" aria-label="Main">
          {nav.map((item) => (
            <a key={item.href} className="nav__link" href={item.href}>
              {item.label}
            </a>
          ))}
          <a className="btn btn--ghost btn--sm" href="#products">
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
          <a className="btn btn--primary" href="#products" onClick={close}>
            Explore products
          </a>
        </nav>
      </div>
    </header>
  );
}
