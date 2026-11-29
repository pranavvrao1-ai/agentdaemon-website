"use client";

import { Suspense, useEffect } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Bell, Inbox, Settings, UserCheck } from "lucide-react";
import { AuthGuard } from "./AuthGuard";
import { AdminSidebar } from "./AdminSidebar";

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/setup"];

function MobileBottomNav() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const filter = searchParams.get("filter");

  const isInbox = pathname === "/admin/conversations" && filter !== "mine";
  const isAssigned = pathname === "/admin/conversations" && filter === "mine";
  const isOverview = pathname === "/admin";
  const isSettings = pathname === "/admin/settings";

  return (
    <nav className="mobile-bottom-nav" aria-label="Command Centre Navigation">
      <Link
        href="/admin/conversations"
        className={`mobile-bottom-nav__item ${isInbox ? "mobile-bottom-nav__item--active" : ""}`}
      >
        <Inbox size={20} aria-hidden="true" />
        <span>Inbox</span>
      </Link>
      <Link
        href="/admin/conversations?filter=mine"
        className={`mobile-bottom-nav__item ${isAssigned ? "mobile-bottom-nav__item--active" : ""}`}
      >
        <UserCheck size={20} aria-hidden="true" />
        <span>Assigned</span>
      </Link>
      <Link
        href="/admin"
        className={`mobile-bottom-nav__item ${isOverview ? "mobile-bottom-nav__item--active" : ""}`}
      >
        <Bell size={20} aria-hidden="true" />
        <span>Overview</span>
      </Link>
      <Link
        href="/admin/settings"
        className={`mobile-bottom-nav__item ${isSettings ? "mobile-bottom-nav__item--active" : ""}`}
      >
        <Settings size={20} aria-hidden="true" />
        <span>Profile</span>
      </Link>
    </nav>
  );
}

/**
 * Client shell for /admin routes.
 * Renders public auth routes (/admin/login, /admin/setup) bare,
 * and wraps all other /admin routes with AuthGuard, AdminSidebar, and mobile bottom nav.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicAdminRoute = PUBLIC_ADMIN_PATHS.some(
    (p) => pathname === p || pathname?.startsWith(`${p}/`),
  );

  useEffect(() => {
    if (!isPublicAdminRoute && typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {});
    }
  }, [isPublicAdminRoute]);

  if (isPublicAdminRoute) {
    return <>{children}</>;
  }

  const isConversations = pathname === "/admin/conversations";

  return (
    <AuthGuard>
      <div className="admin-layout">
        <Suspense fallback={<aside className="admin-sidebar" />}>
          <AdminSidebar />
        </Suspense>
        <main
          className={`admin-content ${isConversations ? "admin-content--flush" : ""}`}
        >
          {children}
        </main>
        <Suspense fallback={null}>
          <MobileBottomNav />
        </Suspense>
      </div>
    </AuthGuard>
  );
}
