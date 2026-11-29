"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import {
  Activity,
  BarChart3,
  Bot,
  CheckCircle,
  Globe,
  History,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  MoreHorizontal,
  Settings,
  User,
  Users,
  X,
} from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";
import { useConversations } from "@/hooks/useConversations";

function getInitials(name?: string | null, email?: string | null): string {
  const source = name || email || "AD";
  const parts = source.trim().split(/\s+/);
  if (parts.length >= 2) {
    return (parts[0][0] + parts[1][0]).toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export function AdminSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { profile, user, signOut } = useAdminAuth();
  const { conversations } = useConversations();
  const [mobileOpen, setMobileOpen] = useState(false);

  const filterParam = searchParams?.get("filter");

  const unreadCount = conversations.reduce(
    (acc, c) => acc + (c.unread_count ?? 0),
    0,
  );
  const waitingCount = conversations.filter(
    (c) => c.status === "waiting" || c.mode === "waiting_human",
  ).length;

  const isOverview = pathname === "/admin";
  const isConversations = pathname === "/admin/conversations";
  const isVisitors = pathname === "/admin/visitors";
  const isSettings = pathname === "/admin/settings";

  async function handleLogout() {
    await signOut();
    router.replace("/admin/login");
  }

  const navItems = [
    {
      label: "Overview",
      href: "/admin",
      icon: LayoutDashboard,
      active: isOverview,
      badge: 0,
    },
    {
      label: "Analytics",
      href: "/admin/analytics",
      icon: BarChart3,
      active: pathname === "/admin/analytics",
      badge: 0,
    },
    {
      label: "Websites",
      href: "/admin/websites",
      icon: Globe,
      active: pathname === "/admin/websites",
      badge: 0,
    },
    {
      label: "Support Inbox",
      href: "/admin/conversations",
      icon: MessageSquare,
      active: isConversations && !filterParam,
      badge: unreadCount,
    },
    {
      label: "Unassigned",
      href: "/admin/conversations?filter=waiting",
      icon: Inbox,
      active: isConversations && filterParam === "waiting",
      badge: waitingCount,
    },
    {
      label: "My Conversations",
      href: "/admin/conversations?filter=mine",
      icon: User,
      active: isConversations && filterParam === "mine",
      badge: 0,
    },
    {
      label: "AI Conversations",
      href: "/admin/conversations?filter=ai",
      icon: Bot,
      active: isConversations && filterParam === "ai",
      badge: 0,
    },
    {
      label: "Resolved",
      href: "/admin/conversations?filter=resolved",
      icon: CheckCircle,
      active: isConversations && filterParam === "resolved",
      badge: 0,
    },
    {
      label: "Infrastructure",
      href: "/admin/infrastructure",
      icon: Activity,
      active: pathname === "/admin/infrastructure",
      badge: 0,
    },
    {
      label: "Activity Log",
      href: "/admin/audit",
      icon: History,
      active: pathname === "/admin/audit",
      badge: 0,
    },
    {
      label: "More",
      href: "/admin/more",
      icon: MoreHorizontal,
      active: pathname === "/admin/more",
      badge: 0,
    },
    {
      label: "Visitors",
      href: "/admin/visitors",
      icon: Users,
      active: isVisitors,
      badge: 0,
    },
  ];

  return (
    <>
      <button
        type="button"
        className="admin-sidebar__toggle"
        aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((prev) => !prev)}
      >
        {mobileOpen ? <X size={18} /> : <Menu size={18} />}
      </button>

      {mobileOpen && (
        <div
          className="admin-sidebar__backdrop"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`admin-sidebar ${mobileOpen ? "admin-sidebar--mobile-open" : ""}`}
        aria-label="Admin Navigation"
      >
        <div className="admin-sidebar__brand">
          <Link
            href="/admin"
            className="admin-sidebar__brand-link"
            onClick={() => setMobileOpen(false)}
          >
            <img src="/images/crest.webp" alt="Agent Daemon" width={28} height={28} />
            <span className="admin-sidebar__brand-text">AGENT DAEMON</span>
          </Link>
        </div>

        <nav className="admin-sidebar__nav">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`admin-sidebar__item ${item.active ? "admin-sidebar__item--active" : ""}`}
                onClick={() => setMobileOpen(false)}
              >
                <Icon size={17} aria-hidden="true" />
                <span className="admin-sidebar__item-label">{item.label}</span>
                {item.badge > 0 && (
                  <span className="admin-sidebar__badge">{item.badge}</span>
                )}
              </Link>
            );
          })}

          <div className="admin-sidebar__divider" role="separator" />

          <Link
            href="/admin/settings"
            className={`admin-sidebar__item ${isSettings ? "admin-sidebar__item--active" : ""}`}
            onClick={() => setMobileOpen(false)}
          >
            <Settings size={17} aria-hidden="true" />
            <span className="admin-sidebar__item-label">Settings</span>
          </Link>
        </nav>

        <div className="admin-sidebar__footer">
          <div className="admin-sidebar__user">
            <div className="admin-sidebar__avatar" aria-hidden="true">
              {getInitials(profile?.display_name || profile?.name, user?.email)}
            </div>
            <div className="admin-sidebar__user-info">
              <div className="admin-sidebar__user-name">
                {profile?.display_name || profile?.name || "Admin"}
              </div>
              <div className="admin-sidebar__user-email">
                {profile?.email || user?.email || ""}
              </div>
            </div>
          </div>

          <button
            type="button"
            className="admin-sidebar__item"
            onClick={handleLogout}
          >
            <LogOut size={17} aria-hidden="true" />
            <span className="admin-sidebar__item-label">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}
