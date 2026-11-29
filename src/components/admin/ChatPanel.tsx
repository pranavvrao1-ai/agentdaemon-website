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
import type { Conversation, Message } from "@/lib/supabase/types";

type ChatPanelProps = {
  conversation: Conversation | null;
  messages: Message[];
  onSendMessage: (content: string) => Promise<void>;
  onAssign: () => Promise<void>;
  onResolve: () => Promise<void>;
  onReturnToAI: () => Promise<void>;
  onExport: () => void;
  currentAdminId?: string;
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
  onSendMessage,
  onAssign,
  onResolve,
  onReturnToAI,
  onExport,
  currentAdminId,
  onMobileBack,
  onToggleMobileDetails,
}: ChatPanelProps) {
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, conversation?.id]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
      textareaRef.current.style.height = `${Math.min(
        textareaRef.current.scrollHeight,
        160,
      )}px`;
    }
  }, [draft]);

  if (!conversation) {
    return (
      <section className="chat-panel" aria-label="Conversation Chat">
        <div className="admin-empty">
          <MessageSquare size={36} strokeWidth={1.5} aria-hidden="true" />
          <p style={{ fontWeight: 600, color: "var(--text-2)" }}>
            Select a conversation
          </p>
          <p style={{ fontSize: "0.875rem" }}>
            Choose a thread from the inbox to view messages and reply.
          </p>
        </div>
      </section>
    );
  }

  const isResolved = conversation.status === "resolved";
  const isAssignedToMe =
    Boolean(currentAdminId) &&
    conversation.assigned_admin_id === currentAdminId;

  async function handleSend() {
    if (!draft.trim() || sending || isResolved) return;
    setSending(true);
    try {
      const content = draft;
      setDraft("");
      await onSendMessage(content);
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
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
              <span className={`admin-badge admin-badge--${conversation.status}`}>
                {conversation.status}
              </span>
              <span className="chat-header__badge">{modeLabel}</span>
            </div>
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
              Assign to Me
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

      <div className="chat-messages">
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
