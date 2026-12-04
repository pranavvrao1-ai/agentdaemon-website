"use client";

import { Search } from "lucide-react";
import type { ConversationWithPreview } from "@/hooks/useConversations";
import type { ProductSource, Profile } from "@/lib/supabase/types";

export type InboxFilterTab = "all" | "unread" | "waiting" | "active" | "resolved";
export type ProductFilter = "all" | ProductSource;

const PRODUCT_LABELS: Record<ProductSource, string> = {
  agentdaemon: "AgentDaemon",
  arbiter: "Arbiter",
  "incident-agent": "Incident Agent",
  gatehub: "GATE HUB",
};

type ConversationInboxProps = {
  conversations: ConversationWithPreview[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  filter: InboxFilterTab;
  onFilterChange: (filter: InboxFilterTab) => void;
  productFilter?: ProductFilter;
  onProductFilterChange?: (product: ProductFilter) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  admins?: Profile[];
};

function formatTimeAgo(dateStr: string): string {
  const diff = Math.max(0, Date.now() - new Date(dateStr).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "now";
  if (mins < 60) return `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h`;
  return `${Math.floor(hrs / 24)}d`;
}

function getAdminInitials(adminId: string | null, admins?: Profile[]): string | null {
  if (!adminId) return null;
  const admin = admins?.find((a) => a.id === adminId);
  if (!admin) return "A";
  const parts = (admin.display_name || admin.name || "A").trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : parts[0].slice(0, 2).toUpperCase();
}

export function ConversationInbox({
  conversations,
  selectedId,
  onSelect,
  filter,
  onFilterChange,
  productFilter = "all",
  onProductFilterChange,
  searchQuery,
  onSearchChange,
  admins,
}: ConversationInboxProps) {
  const tabs: Array<{ key: InboxFilterTab; label: string }> = [
    { key: "all", label: "All" },
    { key: "unread", label: "Unread" },
    { key: "waiting", label: "Human" },
    { key: "active", label: "Open" },
    { key: "resolved", label: "Resolved" },
  ];

  const productTabs: Array<{ key: ProductFilter; label: string }> = [
    { key: "all", label: "All Products" },
    { key: "agentdaemon", label: "AgentDaemon" },
    { key: "arbiter", label: "Arbiter" },
    { key: "incident-agent", label: "Incident Agent" },
    { key: "gatehub", label: "GATE HUB" },
  ];

  const filtered = conversations
    .filter((c) => {
      if (productFilter !== "all" && (c.product_source ?? "agentdaemon") !== productFilter) {
        return false;
      }
      if (filter === "unread") {
        return (c.unread_count ?? 0) > 0;
      }
      if (filter === "waiting") {
        return c.status === "waiting" || c.mode === "waiting_human";
      }
      if (filter === "active") {
        return c.status === "active" || c.status === "assigned";
      }
      if (filter === "resolved") {
        return c.status === "resolved";
      }
      return true;
    })
    .filter((c) => {
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        c.id.toLowerCase().includes(q) ||
        (c.visitor_name ?? "").toLowerCase().includes(q) ||
        (c.visitor_email ?? "").toLowerCase().includes(q) ||
        (c.last_message ?? "").toLowerCase().includes(q)
      );
    })
    .sort(
      (a, b) =>
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime(),
    );

  return (
    <section className="inbox" aria-label="Conversation Inbox">
      <div className="inbox__top">
        <div className="inbox__heading-row">
          <h2 className="inbox__heading">Inbox</h2>
          <span style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>
            {filtered.length}
          </span>
        </div>

        <div className="inbox__search">
          <Search
            size={14}
            className="inbox__search-icon"
            aria-hidden="true"
          />
          <input
            type="search"
            className="inbox__search-input"
            placeholder="Search visitors or messages..."
            aria-label="Search conversations"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>
      </div>

      <div className="inbox__tabs" role="tablist" aria-label="Filter conversations">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={filter === tab.key}
            className={`inbox__tab ${filter === tab.key ? "inbox__tab--active" : ""}`}
            onClick={() => onFilterChange(tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {onProductFilterChange && (
        <div className="inbox__product-tabs" aria-label="Filter by product">
          {productTabs.map((pt) => (
            <button
              key={pt.key}
              type="button"
              className={`inbox__product-pill ${productFilter === pt.key ? "inbox__product-pill--active" : ""}`}
              onClick={() => onProductFilterChange(pt.key)}
            >
              {pt.label}
            </button>
          ))}
        </div>
      )}

      <div className="inbox__list">
        {filtered.length === 0 ? (
          <div className="admin-empty" style={{ padding: "2rem 1rem" }}>
            <p style={{ fontSize: "0.875rem" }}>No conversations match.</p>
          </div>
        ) : (
          filtered.map((conv) => {
            const isSelected = conv.id === selectedId;
            const initials = getAdminInitials(conv.assigned_admin_id, admins);
            const hasUnread = (conv.unread_count ?? 0) > 0;

            return (
              <button
                key={conv.id}
                type="button"
                className={`inbox-item ${isSelected ? "inbox-item--active" : ""}`}
                onClick={() => onSelect(conv.id)}
              >
                <div className="inbox-item__header">
                  <span className="inbox-item__name">
                    {conv.visitor_name || "Anonymous Visitor"}
                  </span>
                  <span className="inbox-item__time">
                    {formatTimeAgo(conv.updated_at)}
                  </span>
                </div>

                <div className="inbox-item__preview">
                  {conv.last_message || "No messages yet"}
                </div>

                <div className="inbox-item__footer">
                  <div className="inbox-item__meta">
                    <span
                      className={`inbox-item__status inbox-item__status--${conv.status}`}
                      title={`Status: ${conv.status}`}
                    />
                    <span className={`product-pill product-pill--${conv.product_source ?? "agentdaemon"}`}>
                      {PRODUCT_LABELS[conv.product_source ?? "agentdaemon"]}
                    </span>
                    <span style={{ textTransform: "capitalize" }}>
                      {conv.mode === "waiting_human" ? "waiting" : conv.mode}
                    </span>
                    {hasUnread && (
                      <span
                        className="inbox-item__unread-badge"
                        title={`${conv.unread_count} unread`}
                      >
                        {conv.unread_count}
                      </span>
                    )}
                  </div>

                  {initials && (
                    <span
                      className="inbox-item__assignee"
                      title="Assigned admin"
                    >
                      {initials}
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>
    </section>
  );
}
