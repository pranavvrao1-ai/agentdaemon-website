"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { nav, productLink, products, site } from "@/content/site";

export function Header() {
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const panelId = useId();
  const menuId = useId();
  const productsBtn = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open && !panel) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (panel) productsBtn.current?.focus();
      setOpen(false);
      setPanel(false);
    };
    const onDown = (e: PointerEvent) => {
      if (panel && !panelRef.current?.contains(e.target as Node) && !productsBtn.current?.contains(e.target as Node)) setPanel(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      document.documentElement.style.overflow = "";
    };
  }, [open, panel]);

  const close = () => {
    setOpen(false);
    setPanel(false);
  };

  return (
    <header className="hd" data-scrolled={scrolled || panel} data-open={open}>
      <div className="hd__bar">
        <Link className="hd__brand" href="/" aria-label={`${site.name}, home`} onClick={close}>
          <img src="/images/crest.webp" width={24} height={24} alt="" />
          <span>{site.name}</span>
        </Link>

        <nav className="hd__nav" aria-label="Main">
          <button
            ref={productsBtn}
            type="button"
            className="hd__link"
            aria-expanded={panel}
            aria-controls={panelId}
            onClick={() => setPanel((v) => !v)}
          >
            Products <ChevronDown size={14} aria-hidden="true" />
          </button>
          {nav.map((item) => (
            <Link key={item.href} className="hd__link" href={item.href} onClick={close}>
              {item.label}
            </Link>
          ))}
          <Link className="btn btn--light btn--sm" href="/#ecosystem" onClick={close}>
            Explore products
          </Link>
        </nav>

        <button
          type="button"
          className="hd__burger"
          aria-expanded={open}
          aria-controls={menuId}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={22} aria-hidden="true" /> : <Menu size={22} aria-hidden="true" />}
        </button>
      </div>

      <div className="hd__panel" id={panelId} ref={panelRef} data-open={panel} hidden={!panel}>
        <ul role="list">
          {products.map((p, i) => (
            <li key={p.id} className={`hd__product acc-${p.accent}`}>
              <span className="mono">0{i + 1}</span>
              <strong>{p.name}</strong>
              <em>{p.tagline}</em>
              <p>{p.oneLine}</p>
              <div className="hd__product-links">
                <Link href={`/#${p.id}`} onClick={close}>
                  See it here <ArrowDownRight size={14} aria-hidden="true" />
                </Link>
                <a href={productLink(p)} target="_blank" rel="noopener noreferrer">
                  Open {p.name} <ArrowUpRight size={14} aria-hidden="true" />
                </a>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <div className="hd__menu" id={menuId} data-open={open} hidden={!open}>
        <nav aria-label="Main, mobile">
          <p className="mono hd__menu-label">Products</p>
          <ul role="list" className="hd__menu-products">
            {products.map((p, i) => (
              <li key={p.id} className={`acc-${p.accent}`}>
                <Link href={`/#${p.id}`} onClick={close}>
                  <span className="mono">0{i + 1}</span>
                  <strong>{p.name}</strong>
                  <em>{p.tagline}</em>
                </Link>
                <a href={productLink(p)} target="_blank" rel="noopener noreferrer" aria-label={`Open ${p.name}`}>
                  <ArrowUpRight size={18} aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
          <ul role="list" className="hd__menu-links">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={close}>{item.label}</Link>
              </li>
            ))}
          </ul>
          <a className="btn btn--light" href={`mailto:${site.email}`}>{site.email}</a>
        </nav>
      </div>
    </header>
  );
}
