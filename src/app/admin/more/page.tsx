"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Activity,
  Bell,
  History,
  LogOut,
  Settings,
  Shield,
  Users,
} from "lucide-react";
import { useAdminAuth } from "@/hooks/useAdminAuth";

export default function AdminMorePage() {
  const router = useRouter();
  const { profile, user, signOut } = useAdminAuth();

  async function handleLogout() {
    await signOut();
    router.replace("/admin/login");
  }

  const items = [
    {
      title: "Infrastructure Health",
      desc: "Live probes for all 3 products, Supabase, Gemini, and Web Push",
      href: "/admin/infrastructure",
      icon: Activity,
    },
    {
      title: "Notification Centre",
      desc: "Mobile push setup, test alerts, and per-product preferences",
      href: "/admin/settings",
      icon: Bell,
    },
    {
      title: "Activity & Audit Log",
      desc: "History of founder configuration changes and operational events",
      href: "/admin/audit",
      icon: History,
    },
    {
      title: "Visitor Directory",
      desc: "Recent support sessions across AgentDaemon, Incident Agent, Arbiter, and GATE HUB",
      href: "/admin/visitors",
      icon: Users,
    },
    {
      title: "Founder Settings",
      desc: "AI chatbot configuration, knowledge base, FAQ, and team",
      href: "/admin/settings",
      icon: Settings,
    },
  ];

  return (
    <div className="ops-page">
      <header className="ops-header">
        <div>
          <h1 className="ops-title">Operations &amp; More</h1>
          <p className="ops-subtitle">
            Signed in as {profile?.display_name || profile?.name || user?.email || "Founder"}
          </p>
        </div>
      </header>

      <div className="ops-more-list">
        {items.map((item) => {
          const Icon = item.icon;
          return (
            <Link key={item.title} href={item.href} className="ops-more-item">
              <div className="ops-more-item__icon">
                <Icon size={18} aria-hidden="true" />
              </div>
              <div>
                <div className="ops-more-item__title">{item.title}</div>
                <div className="ops-more-item__desc">{item.desc}</div>
              </div>
            </Link>
          );
        })}

        <div className="ops-more-item">
          <div className="ops-more-item__icon">
            <Shield size={18} aria-hidden="true" />
          </div>
          <div>
            <div className="ops-more-item__title">Security &amp; Access</div>
            <div className="ops-more-item__desc">
              2-founder cap active · Supabase RLS enforced · No public registration
            </div>
          </div>
        </div>

        <button type="button" className="admin-btn admin-btn--secondary" onClick={handleLogout} style={{ marginTop: "0.75rem" }}>
          <LogOut size={16} /> Sign Out
        </button>
      </div>
    </div>
  );
}
