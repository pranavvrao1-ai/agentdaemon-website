"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BarChart3,
  Globe,
  LayoutDashboard,
  MessageSquare,
  MoreHorizontal,
  WifiOff,
} from "lucide-react";
import { AuthGuard } from "./AuthGuard";
import { AdminSidebar } from "./AdminSidebar";
import { NotificationBell } from "./NotificationBell";
import { ProductProvider, useGlobalProduct, type GlobalProductFilter } from "./ProductContext";
import { useVisualViewport } from "@/hooks/useVisualViewport";

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/setup"];

const PRODUCT_OPTIONS: Array<{ key: GlobalProductFilter; label: string }> = [
  { key: "all", label: "All Products" },
  { key: "agentdaemon", label: "AgentDaemon" },
  { key: "arbiter", label: "Arbiter" },
  { key: "incident-agent", label: "Incident Agent" },
  { key: "gatehub", label: "GATE HUB" },
];

function GlobalProductBar() {
  const { product, setProduct } = useGlobalProduct();
  return (
    <div className="global-product-bar" role="group" aria-label="Global product filter">
      {PRODUCT_OPTIONS.map((opt) => (
        <button
          key={opt.key}
          type="button"
          className={`global-product-pill global-product-pill--${opt.key} ${product === opt.key ? "global-product-pill--active" : ""}`}
          onClick={() => setProduct(opt.key)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}

function MobileBottomNav() {
  const pathname = usePathname();

  const isOverview = pathname === "/admin";
  const isAnalytics = pathname === "/admin/analytics";
  const isWebsites = pathname === "/admin/websites";
  const isSupport = pathname === "/admin/conversations";
  const isMore =
    pathname === "/admin/more" ||
    pathname === "/admin/infrastructure" ||
    pathname === "/admin/audit" ||
    pathname === "/admin/settings" ||
    pathname === "/admin/visitors";

  return (
    <nav className="mobile-bottom-nav mobile-bottom-nav--5" aria-label="Command Centre Navigation">
      <Link
        href="/admin"
        className={`mobile-bottom-nav__item ${isOverview ? "mobile-bottom-nav__item--active" : ""}`}
      >
        <LayoutDashboard size={19} aria-hidden="true" />
        <span>Overview</span>
      </Link>
      <Link
        href="/admin/analytics"
        className={`mobile-bottom-nav__item ${isAnalytics ? "mobile-bottom-nav__item--active" : ""}`}
      >
        <BarChart3 size={19} aria-hidden="true" />
        <span>Analytics</span>
      </Link>
      <Link
        href="/admin/websites"
        className={`mobile-bottom-nav__item ${isWebsites ? "mobile-bottom-nav__item--active" : ""}`}
      >
        <Globe size={19} aria-hidden="true" />
        <span>Websites</span>
      </Link>
      <Link
        href="/admin/conversations"
        className={`mobile-bottom-nav__item ${isSupport ? "mobile-bottom-nav__item--active" : ""}`}
      >
        <MessageSquare size={19} aria-hidden="true" />
        <span>Support</span>
      </Link>
      <Link
        href="/admin/more"
        className={`mobile-bottom-nav__item ${isMore ? "mobile-bottom-nav__item--active" : ""}`}
      >
        <MoreHorizontal size={19} aria-hidden="true" />
        <span>More</span>
      </Link>
    </nav>
  );
}

function AdminLayoutFrame({
  children,
  online,
  isConversations,
}: {
  children: React.ReactNode;
  online: boolean;
  isConversations: boolean;
}) {
  const { mobileChatOpen } = useGlobalProduct();
  const chatFullscreen = isConversations && mobileChatOpen;
  useVisualViewport(chatFullscreen);

  return (
    <div
      className="admin-layout"
      data-mobile-chat-open={chatFullscreen ? "true" : "false"}
    >
      <Suspense fallback={<aside className="admin-sidebar" />}>
        <AdminSidebar />
      </Suspense>

      <header className="mobile-appbar">
        <Link href="/admin" className="mobile-appbar__brand">
          <img src="/images/crest.webp" width={22} height={22} alt="" />
          <span>Command Centre</span>
        </Link>
        <div className="mobile-appbar__right">
          {!online && (
            <span className="mobile-offline-pill" role="status">
              <WifiOff size={12} aria-hidden="true" />
              Offline
            </span>
          )}
          <NotificationBell />
        </div>
      </header>

      <div className="admin-main-column">
        <GlobalProductBar />
        <main
          className={`admin-content ${isConversations ? "admin-content--flush" : ""}`}
        >
          {children}
        </main>
      </div>

      <Suspense fallback={null}>
        <MobileBottomNav />
      </Suspense>
    </div>
  );
}

export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [online, setOnline] = useState(true);
  const isPublicAdminRoute = PUBLIC_ADMIN_PATHS.some(
    (p) => pathname === p || pathname?.startsWith(`${p}/`),
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/", updateViaCache: "none" })
        .catch(() => {});
    }
    setOnline(navigator.onLine);
    const onOnline = () => setOnline(true);
    const onOffline = () => setOnline(false);
    window.addEventListener("online", onOnline);
    window.addEventListener("offline", onOffline);
    return () => {
      window.removeEventListener("online", onOnline);
      window.removeEventListener("offline", onOffline);
    };
  }, []);

  if (isPublicAdminRoute) {
    return <>{children}</>;
  }

  const isConversations = pathname === "/admin/conversations";

  return (
    <AuthGuard>
      <ProductProvider>
        <AdminLayoutFrame online={online} isConversations={isConversations}>
          {children}
        </AdminLayoutFrame>
      </ProductProvider>
    </AuthGuard>
  );
}
