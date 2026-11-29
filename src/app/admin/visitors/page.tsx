"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { Search, ExternalLink } from "lucide-react";
import { useConversations } from "@/hooks/useConversations";
import { NotificationBell } from "@/components/admin/NotificationBell";

type VisitorRow = {
  key: string;
  name: string;
  email: string;
  conversationsCount: number;
  lastActive: string;
  latestConversationId: string;
};

export default function AdminVisitorsPage() {
  const { conversations, loading } = useConversations();
  const [search, setSearch] = useState("");

  const visitors = useMemo(() => {
    const map = new Map<string, VisitorRow>();

    for (const conv of conversations) {
      const key =
        conv.visitor_email ||
        conv.visitor_id ||
        conv.id;

      const existing = map.get(key);
      if (!existing) {
        map.set(key, {
          key,
          name: conv.visitor_name || "Anonymous Visitor",
          email: conv.visitor_email || "—",
          conversationsCount: 1,
          lastActive: conv.updated_at,
          latestConversationId: conv.id,
        });
      } else {
        existing.conversationsCount += 1;
        if (
          new Date(conv.updated_at).getTime() >
          new Date(existing.lastActive).getTime()
        ) {
          existing.lastActive = conv.updated_at;
          existing.latestConversationId = conv.id;
          if (conv.visitor_name) existing.name = conv.visitor_name;
        }
      }
    }

    return Array.from(map.values()).sort(
      (a, b) =>
        new Date(b.lastActive).getTime() - new Date(a.lastActive).getTime(),
    );
  }, [conversations]);

  const filtered = useMemo(() => {
    if (!search.trim()) return visitors;
    const q = search.toLowerCase();
    return visitors.filter(
      (v) =>
        v.name.toLowerCase().includes(q) ||
        v.email.toLowerCase().includes(q),
    );
  }, [visitors, search]);

  return (
    <div>
      <header className="admin-header">
        <div className="admin-header__left">
          <h1 className="admin-header__title">Visitors</h1>
          <p className="admin-header__subtitle">
            People who have started support conversations
          </p>
        </div>
        <div className="admin-header__actions">
          <NotificationBell />
        </div>
      </header>

      <div style={{ marginBottom: "1.25rem", maxWidth: "340px" }}>
        <div className="inbox__search">
          <Search
            size={14}
            className="inbox__search-icon"
            aria-hidden="true"
          />
          <input
            type="search"
            className="inbox__search-input"
            placeholder="Search by name or email..."
            aria-label="Search visitors"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="admin-table-wrap">
        {loading ? (
          <div style={{ padding: "3rem", display: "grid", placeItems: "center" }}>
            <div className="admin-spinner" aria-label="Loading visitors" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty">
            <p>No visitors found.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Conversations</th>
                <th>Last Active</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((visitor) => (
                <tr key={visitor.key}>
                  <td style={{ color: "var(--text)", fontWeight: 600 }}>
                    {visitor.name}
                  </td>
                  <td>{visitor.email}</td>
                  <td>{visitor.conversationsCount}</td>
                  <td>{new Date(visitor.lastActive).toLocaleString()}</td>
                  <td>
                    <Link
                      href={`/admin/conversations?id=${visitor.latestConversationId}`}
                      className="admin-btn admin-btn--secondary admin-btn--sm"
                    >
                      <span>View Chat</span>
                      <ExternalLink size={12} aria-hidden="true" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
