"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown, Menu, X } from "lucide-react";
import { nav, products, site } from "@/content/site";

const productList = [products.daemon, products.arbiter];

export function Header() {
  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const itemRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuId = useId();
  const mobileId = useId();

  // close the Products menu on outside click or Escape
  useEffect(() => {
    if (!productsOpen) return;
    const onDown = (e: PointerEvent) => {
      if (!itemRef.current?.contains(e.target as Node)) setProductsOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setProductsOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [productsOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMobileOpen(false);
    const mq = window.matchMedia("(min-width: 52.01rem)");
    const onWide = () => mq.matches && setMobileOpen(false);
    document.addEventListener("keydown", onKey);
    mq.addEventListener("change", onWide);
    return () => {
      document.removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onWide);
    };
  }, [mobileOpen]);

  return (
    <header className="header">
      <div className="wrap header__bar">
        <a className="brand" href="#top" aria-label={`${site.name}, home`}>
          <img src="/images/crest.webp" width={28} height={28} alt="" />
          <span>{site.name}</span>
        </a>

        <nav className="nav" aria-label="Main">
          {nav.map((item) =>
            item.label === "Products" ? (
              <div className="nav__item" ref={itemRef} key={item.label}>
                <button
                  ref={triggerRef}
                  type="button"
                  className="nav__trigger"
                  aria-expanded={productsOpen}
                  aria-controls={menuId}
                  onClick={() => setProductsOpen((v) => !v)}
                >
                  Products <ChevronDown size={14} aria-hidden="true" />
                </button>
                <div className="menu" id={menuId} data-open={productsOpen}>
                  {productList.map((p) => (
                    <a key={p.id} href={p.href} onClick={() => setProductsOpen(false)}>
                      <span className="menu__index" aria-hidden="true">{p.index}</span>
                      <span className="menu__name">{p.name}</span>
                      <span className="menu__line">{p.oneLine}</span>
                      <span className="menu__host">{p.host}</span>
                    </a>
                  ))}
                </div>
              </div>
            ) : (
              <a key={item.label} className="nav__link" href={item.href}>
                {item.label}
              </a>
            ),
          )}
        </nav>

        <button
          type="button"
          className="burger"
          aria-expanded={mobileOpen}
          aria-controls={mobileId}
          onClick={() => setMobileOpen((v) => !v)}
        >
          {mobileOpen ? "Close" : "Menu"}
          {mobileOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      <div className="mobile" id={mobileId} data-open={mobileOpen} hidden={!mobileOpen}>
        <nav aria-label="Main, mobile">
          <ul className="mobile__primary" role="list">
            {nav.map((item) => (
              <li key={item.label}>
                <a href={item.href} onClick={() => setMobileOpen(false)}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mobile__products">
            <span className="label">Products</span>
            {productList.map((p) => (
              <a key={p.id} href={p.href}>
                <strong>{p.name}</strong>
                {p.oneLine}
              </a>
            ))}
          </div>
        </nav>
      </div>
    </header>
  );
}
