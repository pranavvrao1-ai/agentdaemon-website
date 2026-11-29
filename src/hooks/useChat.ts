'use client';
// ---------------------------------------------------------------------------
// useChat – manages all chat state, localStorage persistence, and API calls.
// ---------------------------------------------------------------------------

import { useState, useCallback, useEffect, useRef } from 'react';
import type { Message, Conversation, VisitorInfo, ChatResponse, CreateConversationResponse } from '@/types/chat';

const LS_SESSION = 'agentdaemon_chat_session';
const LS_CONV = 'agentdaemon_chat_conv';
const LS_MESSAGES = 'agentdaemon_chat_messages';

export interface UseChatReturn {
  messages: Message[];
  isOpen: boolean;
  isLoading: boolean;
  conversationId: string | null;
  sessionToken: string | null;
  mode: 'ai' | 'waiting_human' | 'human';
  visitorInfo: VisitorInfo;

  open: () => void;
  close: () => void;
  toggle: () => void;
  sendMessage: (content: string) => Promise<void>;
  requestHuman: (name: string, email: string) => Promise<void>;
  startNewConversation: () => void;
  clearConversation: () => void;
  setVisitorInfo: (info: VisitorInfo) => void;
  addMessage: (msg: Message) => void;
  setMode: (mode: 'ai' | 'waiting_human' | 'human') => void;
}

/** Persist messages (keep the last 200 to avoid quota issues). */
function saveMessages(msgs: Message[]) {
  try {
    localStorage.setItem(LS_MESSAGES, JSON.stringify(msgs.slice(-200)));
  } catch { /* storage full – ignore */ }
}

function loadMessages(): Message[] {
  try {
    const raw = localStorage.getItem(LS_MESSAGES);
    return raw ? (JSON.parse(raw) as Message[]) : [];
  } catch {
    return [];
  }
}

let idCounter = 0;
function tempId() {
  return `tmp_${Date.now()}_${++idCounter}`;
}

export function useChat(): UseChatReturn {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [mode, setMode] = useState<'ai' | 'waiting_human' | 'human'>('ai');
  const [visitorInfo, setVisitorInfo] = useState<VisitorInfo>({});
  const restored = useRef(false);

  // ---- restore from localStorage on mount and sync from server
  useEffect(() => {
    if (restored.current) return;
    restored.current = true;
    const savedToken = localStorage.getItem(LS_SESSION);
    const savedConv = localStorage.getItem(LS_CONV);
    setSessionToken(savedToken);
    setConversationId(savedConv);
    setMessages(loadMessages());

    if (savedConv && savedToken) {
      fetch(`/api/conversations/${savedConv}`, {
        headers: { 'x-session-token': savedToken },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (!data) return;
          if (Array.isArray(data.messages)) {
            setMessages(data.messages.map((m: Message) => ({ ...m, status: 'sent' as const })));
          }
          if (data.conversation?.mode === 'ai' || data.conversation?.mode === 'waiting_human' || data.conversation?.mode === 'human') {
            setMode(data.conversation.mode);
          }
        })
        .catch(() => { /* ignore when offline or Supabase unconfigured */ });
    }
  }, []);

  // ---- persist on change
  useEffect(() => {
    if (sessionToken) localStorage.setItem(LS_SESSION, sessionToken);
  }, [sessionToken]);

  useEffect(() => {
    if (conversationId) localStorage.setItem(LS_CONV, conversationId);
  }, [conversationId]);

  useEffect(() => {
    if (messages.length) saveMessages(messages);
  }, [messages]);

  // ---- open / close / toggle
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);
  const toggle = useCallback(() => setIsOpen((o) => !o), []);

  // ---- ensure a conversation exists
  const ensureConversation = useCallback(async (): Promise<{ convId: string; token: string }> => {
    if (conversationId && sessionToken) return { convId: conversationId, token: sessionToken };

    const res = await fetch('/api/conversations', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ product: 'agentdaemon' }) });
    if (!res.ok) throw new Error('Failed to create conversation');
    const data = (await res.json()) as CreateConversationResponse;
    setConversationId(data.conversation.id);
    setSessionToken(data.sessionToken);
    return { convId: data.conversation.id, token: data.sessionToken };
  }, [conversationId, sessionToken]);

  // ---- add an external message (used by realtime hook)
  const addMessage = useCallback((msg: Message) => {
    setMessages((prev) => {
      if (prev.some((m) => m.id === msg.id)) return prev;
      return [...prev, msg];
    });
  }, []);

  // ---- send message
  const sendMessage = useCallback(async (content: string) => {
    if (!content.trim()) return;
    setIsLoading(true);

    const optimistic: Message = {
      id: tempId(),
      conversation_id: conversationId ?? '',
      sender_type: 'visitor',
      content: content.trim(),
      created_at: new Date().toISOString(),
      status: 'sending',
    };

    setMessages((prev) => [...prev, optimistic]);

    try {
      const { convId, token } = await ensureConversation();
      optimistic.conversation_id = convId;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ conversationId: convId, sessionToken: token, content: content.trim(), senderType: 'visitor' }),
      });

      if (!res.ok) throw new Error('send failed');
      const data = (await res.json()) as ChatResponse;

      setMessages((prev) => {
        // Replace optimistic with server version (and deduplicate by id)
        const updated = prev.map((m) =>
          m.id === optimistic.id ? { ...data.message, status: 'sent' as const } : m,
        );
        // Append AI reply only if not already added by realtime
        const reply = data.aiMessage ?? data.aiReply;
        if (reply && !updated.some((m) => m.id === reply.id)) {
          updated.push({ ...reply, status: 'sent' as const });
        }
        return updated;
      });
      if (data.mode) {
        setMode(data.mode);
      }
    } catch {
      setMessages((prev) =>
        prev.map((m) => (m.id === optimistic.id ? { ...m, status: 'error' as const } : m)),
      );
    } finally {
      setIsLoading(false);
    }
  }, [conversationId, ensureConversation]);

  // ---- request human support
  const requestHuman = useCallback(async (name: string, email: string) => {
    setIsLoading(true);
    try {
      const { convId, token } = await ensureConversation();
      setVisitorInfo({ name, email });

      const res = await fetch(`/api/conversations/${convId}/takeover`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionToken: token, visitorName: name, visitorEmail: email }),
      });

      if (!res.ok) throw new Error('human request failed');
      setMode('waiting_human');

      const notification: Message = {
        id: tempId(),
        conversation_id: convId,
        sender_type: 'ai',
        content: 'Your request has been sent to our team. Someone will join the conversation shortly.',
        created_at: new Date().toISOString(),
        status: 'sent',
      };
      setMessages((prev) => [...prev, notification]);
    } catch {
      // silent – the user can retry
    } finally {
      setIsLoading(false);
    }
  }, [ensureConversation]);

  // ---- new conversation
  const startNewConversation = useCallback(() => {
    localStorage.removeItem(LS_SESSION);
    localStorage.removeItem(LS_CONV);
    localStorage.removeItem(LS_MESSAGES);
    setMessages([]);
    setConversationId(null);
    setSessionToken(null);
    setMode('ai');
    setVisitorInfo({});
  }, []);

  // ---- clear conversation (keeps the conversation but clears local messages)
  const clearConversation = useCallback(() => {
    localStorage.removeItem(LS_MESSAGES);
    setMessages([]);
  }, []);

  return {
    messages,
    isOpen,
    isLoading,
    conversationId,
    sessionToken,
    mode,
    visitorInfo,
    open,
    close,
    toggle,
    sendMessage,
    requestHuman,
    startNewConversation,
    clearConversation,
    setVisitorInfo,
    addMessage,
    setMode,
  };
}
