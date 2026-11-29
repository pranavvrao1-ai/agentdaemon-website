"use client";

import { Suspense } from "react";
import { usePathname } from "next/navigation";
import { AuthGuard } from "./AuthGuard";
import { AdminSidebar } from "./AdminSidebar";

const PUBLIC_ADMIN_PATHS = ["/admin/login", "/admin/setup"];

/**
 * Client shell for /admin routes.
 * Renders public auth routes (/admin/login, /admin/setup) bare,
 * and wraps all other /admin routes with AuthGuard and AdminSidebar.
 */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isPublicAdminRoute = PUBLIC_ADMIN_PATHS.some(
    (p) => pathname === p || pathname?.startsWith(`${p}/`),
  );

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
      </div>
    </AuthGuard>
  );
}
