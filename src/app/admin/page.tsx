"use client";

import Link from "next/link";
import {
  AlertCircle,
  Bot,
  CheckCircle,
  Inbox,
  MessageSquare,
  UserCheck,
} from "lucide-react";
import { useAdminStats } from "@/hooks/useAdminStats";
import { useConversations } from "@/hooks/useConversations";
import { StatsCard } from "@/components/admin/StatsCard";
import { NotificationBell } from "@/components/admin/NotificationBell";

function formatRelative(dateStr: string): string {
  const diff = Math.max(0, Date.now() - new Date(dateStr).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export default function AdminDashboardPage() {
  const { stats, loading: statsLoading } = useAdminStats();
  const { conversations, loading: convLoading } = useConversations();

  const recentConversations = conversations.slice(0, 8);

  return (
    <div>
      <header className="admin-header">
        <div className="admin-header__left">
          <h1 className="admin-header__title">Overview</h1>
          <p className="admin-header__subtitle">
            Live support activity and conversation metrics
          </p>
        </div>
        <div className="admin-header__actions">
          <NotificationBell />
        </div>
      </header>

      <div className="stats-grid">
        <StatsCard
          label="Total Conversations"
          value={statsLoading ? "—" : stats.total}
          icon={<MessageSquare size={17} />}
        />
        <StatsCard
          label="Open Conversations"
          value={statsLoading ? "—" : stats.open}
          icon={<Inbox size={17} />}
        />
        <StatsCard
          label="Waiting for Support"
          value={statsLoading ? "—" : stats.waiting}
          icon={<AlertCircle size={17} />}
          alert={stats.waiting > 0}
        />
        <StatsCard
          label="Active Human Chats"
          value={statsLoading ? "—" : stats.activeHuman}
          icon={<UserCheck size={17} />}
        />
        <StatsCard
          label="Resolved Conversations"
          value={statsLoading ? "—" : stats.resolved}
          icon={<CheckCircle size={17} />}
        />
        <StatsCard
          label="AI-handled Conversations"
          value={statsLoading ? "—" : stats.aiHandled}
          icon={<Bot size={17} />}
        />
      </div>

      <section className="activity-section" aria-label="Recent Activity">
        <div className="activity-section__header">
          <h2 className="activity-section__title">Recent Activity</h2>
          <Link
            href="/admin/conversations"
            className="admin-btn admin-btn--secondary admin-btn--sm"
          >
            Open Inbox
          </Link>
        </div>

        {convLoading ? (
          <div style={{ padding: "2rem", display: "grid", placeItems: "center" }}>
            <div className="admin-spinner" aria-label="Loading recent activity" />
          </div>
        ) : recentConversations.length === 0 ? (
          <p style={{ color: "var(--text-3)", fontSize: "0.875rem" }}>
            No conversations recorded yet.
          </p>
        ) : (
          <div className="activity-list">
            {recentConversations.map((conv) => (
              <Link
                key={conv.id}
                href={`/admin/conversations?id=${conv.id}`}
                className="activity-item"
              >
                <div className="activity-item__main">
                  <span
                    className={`inbox-item__status inbox-item__status--${conv.status}`}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div className="activity-item__title">
                      {conv.visitor_name || "Anonymous Visitor"}
                    </div>
                    <div className="activity-item__desc">
                      {conv.last_message || "Started a conversation"}
                    </div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <span className={`admin-badge admin-badge--${conv.status}`}>
                    {conv.status}
                  </span>
                  <span className="activity-item__time">
                    {formatRelative(conv.updated_at)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
