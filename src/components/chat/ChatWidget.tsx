'use client';

import { useState, useRef, useEffect, useCallback, type KeyboardEvent, type FormEvent } from 'react';
import { usePathname } from 'next/navigation';
import { MessageCircle, X, SquarePen, Trash2, Send } from 'lucide-react';
import { useChat } from '@/hooks/useChat';
import { useRealtimeMessages } from '@/hooks/useRealtimeMessages';
import type { Message } from '@/types/chat';

const WELCOME_MESSAGE =
  "Hi! Welcome to AgentDaemon.\n\nI'm the AgentDaemon assistant. I can help you understand our products, answer technical questions and connect you with our team.";

const SUGGESTED_QUESTIONS = [
  'What is AgentDaemon?',
  'Tell me about Arbiter.',
  'How does AgentDaemon work?',
  'I need technical support.',
  'I want to speak to the team.',
];

const HUMAN_INTENT_RE = /\b(speak\s+(to|with)\s+(the\s+)?team|human|real\s+person|live\s+support|talk\s+to\s+someone|agent)\b/i;

function formatRelativeTime(iso: string): string {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (diffSec < 60) return 'just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDays = Math.floor(diffHr / 24);
  return `${diffDays}d ago`;
}

function getInitials(name?: string): string {
  if (!name) return 'AD';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function ChatWidget() {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  const {
    messages,
    isOpen,
    isLoading,
    conversationId,
    mode,
    visitorInfo,
    open,
    close,
    sendMessage,
    requestHuman,
    startNewConversation,
    clearConversation,
    addMessage,
    setMode,
  } = useChat();

  useRealtimeMessages(conversationId, addMessage, setMode);

  const [isClosing, setIsClosing] = useState(false);
  const [input, setInput] = useState('');
  const [humanPromptStep, setHumanPromptStep] = useState<'none' | 'confirm' | 'form'>('none');
  const [formName, setFormName] = useState(visitorInfo.name ?? '');
  const [formEmail, setFormEmail] = useState(visitorInfo.email ?? '');
  const [, setTick] = useState(0);

  const bodyRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Refresh relative timestamps every 30s while open
  useEffect(() => {
    if (!isOpen) return;
    const id = setInterval(() => setTick((t) => t + 1), 30000);
    return () => clearInterval(id);
  }, [isOpen]);

  // Keep form fields synced if visitorInfo updates
  useEffect(() => {
    if (visitorInfo.name) setFormName(visitorInfo.name);
    if (visitorInfo.email) setFormEmail(visitorInfo.email);
  }, [visitorInfo]);

  // Auto-scroll to bottom on new messages or prompt changes
  useEffect(() => {
    if (!isOpen || !bodyRef.current) return;
    bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [isOpen, messages, isLoading, humanPromptStep]);

  // Focus textarea when opened
  useEffect(() => {
    if (isOpen && !isClosing) {
      textareaRef.current?.focus();
    }
  }, [isOpen, isClosing]);

  const handleClose = useCallback(() => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      close();
    }, 200);
  }, [close]);

  const handleToggle = useCallback(() => {
    if (isOpen) {
      handleClose();
    } else {
      open();
    }
  }, [isOpen, handleClose, open]);

  // Auto-resize textarea up to 4 lines
  const adjustTextarea = useCallback(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 100)}px`;
  }, []);

  const handleSend = useCallback(
    async (text?: string) => {
      const content = (text ?? input).trim();
      if (!content || isLoading) return;

      if (!text) {
        setInput('');
        if (textareaRef.current) textareaRef.current.style.height = 'auto';
      }

      if (mode === 'ai' && HUMAN_INTENT_RE.test(content)) {
        setHumanPromptStep('confirm');
        if (text === 'I want to speak to the team.') {
          return;
        }
      }

      await sendMessage(content);
    },
    [input, isLoading, mode, sendMessage],
  );

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  const handleConfirmHuman = async () => {
    if (visitorInfo.name && visitorInfo.email) {
      setHumanPromptStep('none');
      await requestHuman(visitorInfo.name, visitorInfo.email);
    } else {
      setHumanPromptStep('form');
    }
  };

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const name = formName.trim();
    const email = formEmail.trim();
    if (!name || !email) return;
    setHumanPromptStep('none');
    await requestHuman(name, email);
  };

  const handleNewChat = () => {
    setHumanPromptStep('none');
    startNewConversation();
  };

  const handleClear = () => {
    setHumanPromptStep('none');
    clearConversation();
  };

  const statusLabel =
    mode === 'waiting_human'
      ? 'Waiting for support...'
      : mode === 'human'
        ? 'Live support'
        : 'Online';

  const renderMessage = (msg: Message) => {
    const statusClass =
      msg.status === 'sending'
        ? 'chat-msg--sending'
        : msg.status === 'error'
          ? 'chat-msg--error'
          : '';

    return (
      <div key={msg.id} className={`chat-msg chat-msg--${msg.sender_type} ${statusClass}`}>
        {msg.sender_type === 'ai' && (
          <div className="chat-msg__avatar" aria-hidden="true">
            <img src="/images/crest.webp" width={18} height={18} alt="" />
          </div>
        )}
        {msg.sender_type === 'admin' && (
          <div className="chat-msg__avatar" aria-hidden="true">
            {getInitials(msg.sender_name)}
          </div>
        )}
        <div>
          {msg.sender_type === 'admin' && (
            <div className="chat-msg__sender">
              <span>{msg.sender_name || 'AgentDaemon Team'}</span>
              <span className="chat-msg__admin-tag">Admin</span>
            </div>
          )}
          <div className="chat-msg__bubble">{msg.content}</div>
          <div className="chat-msg__time">
            {msg.status === 'error' ? 'Failed to send' : formatRelativeTime(msg.created_at)}
          </div>
        </div>
      </div>
    );
  };

  if (isAdminRoute) {
    return null;
  }

  return (
    <>
      {isOpen && (
        <section
          className={`chat-window${isClosing ? ' chat-window--closing' : ''}`}
          aria-label="AgentDaemon Chat"
          role="dialog"
        >
          <header className="chat-header">
            <img
              className="chat-header__logo"
              src="/images/crest.webp"
              width={24}
              height={24}
              alt=""
            />
            <div className="chat-header__title">
              <span>AgentDaemon</span>
              <span className="chat-header__status">
                <span
                  className={`chat-header__status-dot${
                    mode === 'waiting_human' ? ' chat-header__status-dot--waiting' : ''
                  }`}
                />
                {statusLabel}
              </span>
            </div>
            <div className="chat-header__actions">
              <button
                type="button"
                className="chat-header__btn"
                onClick={handleNewChat}
                aria-label="New Chat"
                title="New Chat"
              >
                <SquarePen />
              </button>
              <button
                type="button"
                className="chat-header__btn"
                onClick={handleClear}
                aria-label="Clear"
                title="Clear messages"
              >
                <Trash2 />
              </button>
              <button
                type="button"
                className="chat-header__btn"
                onClick={handleClose}
                aria-label="Close chat"
                title="Close"
              >
                <X />
              </button>
            </div>
          </header>

          <div className="chat-body" ref={bodyRef}>
            {/* Welcome message */}
            <div className="chat-msg chat-msg--ai">
              <div className="chat-msg__avatar" aria-hidden="true">
                <img src="/images/crest.webp" width={18} height={18} alt="" />
              </div>
              <div>
                <div className="chat-msg__bubble">{WELCOME_MESSAGE}</div>
              </div>
            </div>

            {/* Suggested questions when no messages yet */}
            {messages.length === 0 && humanPromptStep === 'none' && (
              <div className="chat-suggestions" role="group" aria-label="Suggested questions">
                {SUGGESTED_QUESTIONS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className="chat-suggestion"
                    onClick={() => void handleSend(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Conversation messages */}
            {messages.map(renderMessage)}

            {/* Human support confirmation prompt */}
            {humanPromptStep === 'confirm' && (
              <div className="chat-human-prompt">
                <p className="chat-human-prompt__text">
                  Would you like to speak with someone from our team?
                </p>
                <div className="chat-human-prompt__buttons">
                  <button
                    type="button"
                    className="chat-human-btn chat-human-btn--primary"
                    onClick={() => void handleConfirmHuman()}
                  >
                    Yes, connect me
                  </button>
                  <button
                    type="button"
                    className="chat-human-btn chat-human-btn--ghost"
                    onClick={() => setHumanPromptStep('none')}
                  >
                    No, continue with AI
                  </button>
                </div>
              </div>
            )}

            {/* Inline contact form for human hand-off */}
            {humanPromptStep === 'form' && (
              <form className="chat-inline-form" onSubmit={(e) => void handleFormSubmit(e)}>
                <label>
                  Name
                  <input
                    type="text"
                    required
                    placeholder="Your name"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                  />
                </label>
                <label>
                  Email
                  <input
                    type="email"
                    required
                    placeholder="you@company.com"
                    value={formEmail}
                    onChange={(e) => setFormEmail(e.target.value)}
                  />
                </label>
                <div className="chat-human-prompt__buttons">
                  <button type="submit" className="chat-human-btn chat-human-btn--primary">
                    Connect me
                  </button>
                  <button
                    type="button"
                    className="chat-human-btn chat-human-btn--ghost"
                    onClick={() => setHumanPromptStep('none')}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Typing indicator */}
            {isLoading && (
              <div className="chat-typing" aria-label="Assistant is typing">
                <div className="chat-typing__dots">
                  <span className="chat-typing__dot" />
                  <span className="chat-typing__dot" />
                  <span className="chat-typing__dot" />
                </div>
              </div>
            )}
          </div>

          <div className="chat-input">
            <textarea
              ref={textareaRef}
              className="chat-input__textarea"
              rows={1}
              placeholder="Ask anything..."
              value={input}
              disabled={isLoading}
              onChange={(e) => {
                setInput(e.target.value);
                adjustTextarea();
              }}
              onKeyDown={handleKeyDown}
              aria-label="Message input"
            />
            <button
              type="button"
              className="chat-input__send"
              disabled={isLoading || !input.trim()}
              onClick={() => void handleSend()}
              aria-label="Send message"
            >
              <Send />
            </button>
          </div>
        </section>
      )}

      <button
        type="button"
        className={`chat-fab${isOpen || conversationId ? ' chat-fab--active' : ''}`}
        onClick={handleToggle}
        aria-label={isOpen ? 'Close chat' : 'Open chat'}
        aria-expanded={isOpen}
      >
        {isOpen ? <X /> : <MessageCircle />}
      </button>
    </>
  );
}
