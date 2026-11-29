"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useConversations } from "@/hooks/useConversations";
import { useRealtimeAdmin } from "@/hooks/useRealtimeAdmin";

function formatRelative(dateStr: string): string {
  const diff = Math.max(0, Date.now() - new Date(dateStr).getTime());
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

export function NotificationBell() {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const { conversations, refetch } = useConversations();

  const waitingConversations = conversations.filter(
    (c) => c.status === "waiting" || c.mode === "waiting_human",
  );

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      "Notification" in window &&
      Notification.permission === "default"
    ) {
      Notification.requestPermission().catch(() => {});
    }
  }, []);

  useRealtimeAdmin({
    onNewConversation: (conv) => {
      refetch();
      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted" &&
        (conv.status === "waiting" || conv.mode === "waiting_human")
      ) {
        new Notification("New Support Request", {
          body: `${conv.visitor_name || "Anonymous Visitor"} requested human support.`,
        });
      }
    },
    onConversationUpdate: (conv) => {
      refetch();
      if (
        typeof window !== "undefined" &&
        "Notification" in window &&
        Notification.permission === "granted" &&
        conv.mode === "waiting_human"
      ) {
        new Notification("Human Support Requested", {
          body: `${conv.visitor_name || "Visitor"} is waiting for an agent.`,
        });
      }
    },
  });

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="notification-bell" ref={containerRef}>
      <button
        type="button"
        className="notification-bell__btn"
        aria-label={`Notifications (${waitingConversations.length} waiting)`}
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Bell size={17} aria-hidden="true" />
        {waitingConversations.length > 0 && (
          <span className="notification-bell__count">
            {waitingConversations.length}
          </span>
        )}
      </button>

      {open && (
        <div className="notification-bell__dropdown" role="menu">
          <div className="notification-bell__header">
            <span>Waiting for Support</span>
            <span style={{ color: "var(--text-3)" }}>
              {waitingConversations.length}
            </span>
          </div>

          <div className="notification-bell__list">
            {waitingConversations.length === 0 ? (
              <div
                style={{
                  padding: "1.25rem",
                  textAlign: "center",
                  color: "var(--text-3)",
                  fontSize: "0.8125rem",
                }}
              >
                No visitors waiting for support.
              </div>
            ) : (
              waitingConversations.slice(0, 8).map((conv) => (
                <Link
                  key={conv.id}
                  href={`/admin/conversations?id=${conv.id}`}
                  className="notification-bell__item"
                  onClick={() => setOpen(false)}
                >
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      fontWeight: 600,
                      color: "var(--text)",
                    }}
                  >
                    <span>{conv.visitor_name || "Anonymous Visitor"}</span>
                    <span style={{ color: "var(--text-3)", fontWeight: 400 }}>
                      {formatRelative(conv.updated_at)}
                    </span>
                  </div>
                  <div style={{ color: "var(--text-2)" }}>
                    {conv.last_message || "Requested human support"}
                  </div>
                </Link>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
