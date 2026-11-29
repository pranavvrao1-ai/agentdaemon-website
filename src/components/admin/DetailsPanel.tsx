"use client";

import { useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type {
  Conversation,
  InternalNote,
  Profile,
} from "@/lib/supabase/types";

type DetailsPanelProps = {
  conversation: Conversation | null;
  notes: InternalNote[];
  admins: Profile[];
  previousConversations?: Conversation[];
  onAddNote: (content: string) => Promise<void>;
  onReassign: (adminId: string) => Promise<void>;
  onSelectConversation?: (id: string) => void;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
};

function formatDateTime(dateStr: string): string {
  return new Date(dateStr).toLocaleString([], {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function DetailsPanel({
  conversation,
  notes,
  admins,
  previousConversations = [],
  onAddNote,
  onReassign,
  onSelectConversation,
  mobileOpen = false,
  onCloseMobile,
}: DetailsPanelProps) {
  const [noteDraft, setNoteDraft] = useState("");
  const [savingNote, setSavingNote] = useState(false);

  if (!conversation) {
    return (
      <aside className="details-panel" aria-label="Conversation Details">
        <div className="admin-empty">
          <p style={{ fontSize: "0.8125rem" }}>
            Visitor and conversation details will appear here.
          </p>
        </div>
      </aside>
    );
  }

  const metadata = conversation.metadata ?? {};
  const browserInfo =
    (metadata.userAgent as string) ||
    (metadata.browser as string) ||
    (metadata.platform as string) ||
    "Unknown";

  async function handleNoteSubmit(e: FormEvent) {
    e.preventDefault();
    if (!noteDraft.trim() || savingNote) return;
    setSavingNote(true);
    try {
      await onAddNote(noteDraft);
      setNoteDraft("");
    } finally {
      setSavingNote(false);
    }
  }

  return (
    <aside
      className={`details-panel ${mobileOpen ? "details-panel--mobile-open" : ""}`}
      aria-label="Conversation Details"
    >
      {onCloseMobile && (
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            marginBottom: "0.75rem",
          }}
          className="mobile-only-close"
        >
          <button
            type="button"
            className="mobile-back-btn"
            onClick={onCloseMobile}
            aria-label="Close details"
          >
            <X size={16} />
          </button>
        </div>
      )}

      <div className="details-card">
        <h3 className="details-card__title">Visitor Information</h3>
        <div className="details-card__rows">
          <div className="details-card__row">
            <span className="details-card__key">Name</span>
            <span className="details-card__value">
              {conversation.visitor_name || "Anonymous Visitor"}
            </span>
          </div>
          <div className="details-card__row">
            <span className="details-card__key">Email</span>
            <span className="details-card__value">
              {conversation.visitor_email || "—"}
            </span>
          </div>
          <div className="details-card__row">
            <span className="details-card__key">First seen</span>
            <span className="details-card__value">
              {formatDateTime(conversation.created_at)}
            </span>
          </div>
          <div className="details-card__row">
            <span className="details-card__key">Last active</span>
            <span className="details-card__value">
              {formatDateTime(conversation.updated_at)}
            </span>
          </div>
          <div className="details-card__row">
            <span className="details-card__key">Device</span>
            <span className="details-card__value" title={browserInfo}>
              {browserInfo.length > 26
                ? `${browserInfo.slice(0, 26)}...`
                : browserInfo}
            </span>
          </div>
        </div>
      </div>

      <div className="details-card">
        <h3 className="details-card__title">Conversation Info</h3>
        <div className="details-card__rows">
          <div className="details-card__row">
            <span className="details-card__key">Started</span>
            <span className="details-card__value">
              {formatDateTime(conversation.created_at)}
            </span>
          </div>
          <div className="details-card__row">
            <span className="details-card__key">Status</span>
            <span className={`admin-badge admin-badge--${conversation.status}`}>
              {conversation.status}
            </span>
          </div>
          <div className="details-card__row">
            <span className="details-card__key">Mode</span>
            <span
              className="details-card__value"
              style={{ textTransform: "capitalize" }}
            >
              {conversation.mode.replace("_", " ")}
            </span>
          </div>
          <div className="details-card__row">
            <span className="details-card__key">Assigned to</span>
            <select
              className="details-card__select"
              aria-label="Reassign conversation"
              value={conversation.assigned_admin_id ?? ""}
              onChange={(e) => {
                if (e.target.value) onReassign(e.target.value);
              }}
            >
              <option value="">Unassigned</option>
              {admins.map((admin) => (
                <option key={admin.id} value={admin.id}>
                  {admin.display_name || admin.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="details-card">
        <h3 className="details-card__title">Internal Notes</h3>
        <div className="note-list">
          {notes.length === 0 ? (
            <p style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>
              No internal notes yet. Notes are never visible to visitors.
            </p>
          ) : (
            notes.map((note) => {
              const author = admins.find((a) => a.id === note.admin_id);
              return (
                <div key={note.id} className="note-item">
                  <div className="note-item__meta">
                    <span>{author?.display_name || author?.name || "Admin"}</span>
                    <span>{formatDateTime(note.created_at)}</span>
                  </div>
                  <div className="note-item__content">{note.content}</div>
                </div>
              );
            })
          )}
        </div>

        <form className="note-input" onSubmit={handleNoteSubmit}>
          <textarea
            className="note-input__textarea"
            placeholder="Add a private note..."
            value={noteDraft}
            onChange={(e) => setNoteDraft(e.target.value)}
            disabled={savingNote}
            aria-label="Internal note"
          />
          <button
            type="submit"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            disabled={savingNote || !noteDraft.trim()}
          >
            {savingNote ? "Adding..." : "Add Note"}
          </button>
        </form>
      </div>

      <div className="details-card">
        <h3 className="details-card__title">Tags</h3>
        <p style={{ fontSize: "0.75rem", color: "var(--text-3)" }}>
          Conversation tagging coming soon.
        </p>
      </div>

      {previousConversations.length > 0 && (
        <div className="details-card">
          <h3 className="details-card__title">Previous Conversations</h3>
          <div className="details-card__rows">
            {previousConversations.map((prev) => (
              <button
                key={prev.id}
                type="button"
                className="details-card__row"
                style={{
                  background: "none",
                  border: 0,
                  padding: "0.35rem 0",
                  cursor: "pointer",
                  width: "100%",
                  textAlign: "left",
                }}
                onClick={() => onSelectConversation?.(prev.id)}
              >
                <span className="details-card__key">
                  {formatDateTime(prev.created_at)}
                </span>
                <span className={`admin-badge admin-badge--${prev.status}`}>
                  {prev.status}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
