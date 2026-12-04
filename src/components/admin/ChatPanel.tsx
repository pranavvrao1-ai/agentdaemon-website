"use client";

import { useState, useRef, useEffect, type KeyboardEvent } from "react";
import {
  ArrowLeft,
  Bot,
  CheckCircle,
  Download,
  Info,
  MessageSquare,
  Send,
  UserCheck,
} from "lucide-react";
import type { Conversation, Message, ProductSource, Profile } from "@/lib/supabase/types";

const PRODUCT_LABELS: Record<ProductSource, string> = {
  agentdaemon: "AgentDaemon",
  arbiter: "Arbiter",
  "incident-agent": "Incident Agent",
  gatehub: "GATE HUB",
};

type ChatPanelProps = {
  conversation: Conversation | null;
  messages: Message[];
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onSendMessage: (content: string) => Promise<void>;
  onAssign: () => Promise<void>;
  onResolve: () => Promise<void>;
  onReopen?: () => Promise<void>;
  onReturnToAI: () => Promise<void>;
  onExport: () => void;
  currentAdminId?: string;
  admins?: Profile[];
  onMobileBack?: () => void;
  onToggleMobileDetails?: () => void;
};

function formatMessageTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getInitials(name?: string | null): string {
  const src = name || "Admin";
  const parts = src.trim().split(/\s+/);
  return parts.length >= 2
    ? (parts[0][0] + parts[1][0]).toUpperCase()
    : src.slice(0, 2).toUpperCase();
}

export function ChatPanel({
  conversation,
  messages,
  loading = false,
  error = null,
  onRetry,
  onSendMessage,
  onAssign,
  onResolve,
  onReopen,
  onReturnToAI,
  onExport,
  currentAdminId,
  admins,
  onMobileBack,
  onToggleMobileDetails,
}: ChatPanelProps) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const messagesListRef = useRef<HTMLDivElement>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const isNearBottomRef = useRef(true);
  const sendingRef = useRef(false);

  // Restore saved draft when switching conversations
  useEffect(() => {
    if (!conversation?.id) {
      setDraft("");
      return;
    }
    try {
      const saved = sessionStorage.getItem(`ad_draft_${conversation.id}`);
      setDraft(saved ?? "");
    } catch {
      setDraft("");
    }
    isNearBottomRef.current = true;
  }, [conversation?.id]);

  // Persist draft safely
  useEffect(() => {
    if (!conversation?.id) return;
    try {
      if (draft) sessionStorage.setItem(`ad_draft_${conversation.id}`, draft);
      else sessionStorage.removeItem(`ad_draft_${conversation.id}`);
    } catch {}
  }, [conversation?.id, draft]);

  // Smart auto-scroll: only scroll when near bottom (don't hijack reading older history)
  useEffect(() => {
    if (isNearBottomRef.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages.length, conversation?.id]);

  // Keep latest message visible when Android keyboard resizes VisualViewport
  useEffect(() => {
    const vv = typeof window !== "undefined" ? window.visualViewport : null;
    if (!vv) return;
    const onResize = () => {
      if (isNearBottomRef.current) {
        messagesEndRef.current?.scrollIntoView({ behavior: "auto" });
      }
    };
    vv.addEventListener("resize", onResize, { passive: true });
    return () => vv.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        140,
      )}px`;
    }
  }, [draft]);

  if (!conversation) {
    return (
      <section className="chat-panel" aria-label="Conversation Chat">
        <div className="admin-empty">
          {loading ? (
            <>
              <div className="admin-spinner" aria-label="Loading conversation" />
              <p style={{ fontSize: "0.875rem" }}>Loading conversation...</p>
            </>
          ) : error ? (
            <>
              <p style={{ fontWeight: 600, color: "#f87171" }}>{error}</p>
              {onRetry && (
                <button type="button" className="admin-btn admin-btn--secondary admin-btn--sm" onClick={onRetry}>
                  Retry
                </button>
              )}
            </>
          ) : (
            <>
              <MessageSquare size={36} strokeWidth={1.5} aria-hidden="true" />
              <p style={{ fontWeight: 600, color: "var(--text-2)" }}>
                Select a conversation
              </p>
              <p style={{ fontSize: "0.875rem" }}>
                Choose a thread from the inbox to view messages and reply.
              </p>
            </>
          )}
        </div>
      </section>
    );
  }

  const isResolved = conversation.status === "resolved";
  const isAssignedToMe =
    Boolean(currentAdminId) &&
    conversation.assigned_admin_id === currentAdminId;
  const assignedAdmin = conversation.assigned_admin_id
    ? admins?.find((a) => a.id === conversation.assigned_admin_id)
    : null;
  const isHandledByOther =
    Boolean(conversation.assigned_admin_id) && !isAssignedToMe;
  const productSource: ProductSource = conversation.product_source ?? "agentdaemon";

  async function handleSend() {
    const trimmed = draft.trim();
    if (!trimmed || sendingRef.current || isResolved) return;
    sendingRef.current = true;
    setSending(true);
    setActionError(null);
    const content = draft;
    try {
      setDraft("");
      isNearBottomRef.current = true;
      await onSendMessage(content);
    } catch (err) {
      setDraft(content);
      setActionError(err instanceof Error ? err.message : "Failed to send message");
    } finally {
      sendingRef.current = false;
      setSending(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    const isCoarsePointer =
      typeof window !== "undefined" &&
      window.matchMedia("(pointer: coarse)").matches;
    // On touch/mobile keyboards, Enter inserts a newline and tap Send submits.
    // On desktop, Enter submits and Shift+Enter inserts a newline.
    if (!isCoarsePointer && e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  const modeLabel =
    conversation.mode === "ai"
      ? "AI"
      : conversation.mode === "waiting_human"
        ? "Waiting"
        : "Human";

  return (
    <section className="chat-panel" aria-label="Conversation Chat">
      <header className="chat-header">
        <div className="chat-header__left">
          {onMobileBack && (
            <button
              type="button"
              className="mobile-back-btn"
              onClick={onMobileBack}
              aria-label="Back to inbox"
            >
              <ArrowLeft size={16} />
            </button>
          )}
          <div className="chat-header__info">
            <div className="chat-header__name-row">
              <span className="chat-header__name">
                {conversation.visitor_name || "Anonymous Visitor"}
              </span>
              <span className={`product-pill product-pill--${productSource}`}>
                {PRODUCT_LABELS[productSource]}
              </span>
              <span className={`admin-badge admin-badge--${conversation.status}`}>
                {conversation.status}
              </span>
              <span className="chat-header__badge">{modeLabel}</span>
            </div>
            {isHandledByOther && (
              <span className="chat-header__handler">
                Currently handled by {assignedAdmin?.display_name || assignedAdmin?.name || "Cofounder"}
              </span>
            )}
            {conversation.visitor_email && (
              <span className="chat-header__email">
                {conversation.visitor_email}
              </span>
            )}
          </div>
        </div>

        <div className="chat-header__actions">
          {!isAssignedToMe && !isResolved && (
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={onAssign}
            >
              <UserCheck size={14} aria-hidden="true" />
              {isHandledByOther ? "Take Over" : "Assign to Me"}
            </button>
          )}
          {conversation.mode !== "ai" && !isResolved && (
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={onReturnToAI}
            >
              <Bot size={14} aria-hidden="true" />
              Return to AI
            </button>
          )}
          {isResolved && onReopen && (
            <button
              type="button"
              className="admin-btn admin-btn--secondary admin-btn--sm"
              onClick={onReopen}
            >
              Reopen
            </button>
          )}
          {!isResolved && (
            <button
              type="button"
              className="admin-btn admin-btn--primary admin-btn--sm"
              onClick={onResolve}
            >
              <CheckCircle size={14} aria-hidden="true" />
              Resolve
            </button>
          )}
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            onClick={onExport}
            aria-label="Export transcript"
          >
            <Download size={14} aria-hidden="true" />
            Export
          </button>
          {onToggleMobileDetails && (
            <button
              type="button"
              className="mobile-back-btn"
              onClick={onToggleMobileDetails}
              aria-label="Conversation details"
            >
              <Info size={16} />
            </button>
          )}
        </div>
      </header>

      {(error || actionError) && (
        <div className="chat-error-banner" role="alert">
          <span>{actionError || error}</span>
          {onRetry && error && (
            <button type="button" className="admin-btn admin-btn--secondary admin-btn--sm" onClick={onRetry}>
              Retry
            </button>
          )}
        </div>
      )}

      <div
        ref={messagesListRef}
        className="chat-messages"
        onScroll={() => {
          const el = messagesListRef.current;
          if (!el) return;
          isNearBottomRef.current =
            el.scrollHeight - el.scrollTop - el.clientHeight < 120;
        }}
      >
        {messages.map((msg) => {
          const isSystem =
            msg.sender_id === "system" ||
            msg.sender_name === "System";

          if (isSystem) {
            return (
              <div key={msg.id} className="chat-msg chat-msg--system">
                <span className="chat-msg--system-text">{msg.content}</span>
              </div>
            );
          }

          const isVisitor = msg.sender_type === "visitor";
          const isAI = msg.sender_type === "ai";

          return (
            <div
              key={msg.id}
              className={`chat-msg chat-msg--${msg.sender_type}`}
            >
              {!isVisitor && (
                <div className="chat-msg__sender-row">
                  <div className="chat-msg__avatar" aria-hidden="true">
                    {isAI ? (
                      <Bot size={13} />
                    ) : (
                      getInitials(msg.sender_name)
                    )}
                  </div>
                  <span className="chat-msg__sender">
                    {isAI ? "AI Assistant" : msg.sender_name || "Support Agent"}
                  </span>
                </div>
              )}

              <div className="chat-msg__bubble">{msg.content}</div>
              <span className="chat-msg__time">
                {formatMessageTime(msg.created_at)}
              </span>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      <div
        className={`chat-composer ${isResolved ? "chat-composer--disabled" : ""}`}
      >
        <textarea
          ref={textareaRef}
          className="chat-composer__input"
          placeholder={
            isResolved
              ? "This conversation is resolved."
              : "Reply to visitor... (Enter to send, Shift+Enter for newline)"
          }
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={isResolved || sending}
          rows={1}
          aria-label="Reply message"
        />
        <button
          type="button"
          className="chat-composer__send"
          onClick={handleSend}
          disabled={isResolved || sending || !draft.trim()}
        >
          <Send size={15} aria-hidden="true" />
          <span>{sending ? "Sending" : "Send"}</span>
        </button>
      </div>
    </section>
  );
}
