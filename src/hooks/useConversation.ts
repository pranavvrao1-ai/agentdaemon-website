"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  Conversation,
  ConversationStatus,
  InternalNote,
  Message,
} from "@/lib/supabase/types";

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function useConversation(conversationId: string | null) {
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [notes, setNotes] = useState<InternalNote[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    if (!conversationId || !isSupabaseConfigured()) {
      setConversation(null);
      setMessages([]);
      setNotes([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      const supabase = createClient();

      const [convRes, msgsRes, notesRes] = await Promise.all([
        supabase
          .from("conversations")
          .select("*")
          .eq("id", conversationId)
          .single(),
        supabase
          .from("messages")
          .select("*")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true }),
        supabase
          .from("internal_notes")
          .select("*")
          .eq("conversation_id", conversationId)
          .order("created_at", { ascending: true }),
      ]);

      if (convRes.error) {
        setError(convRes.error.message);
      } else {
        setConversation(convRes.data as Conversation);
        setError(null);
      }

      setMessages((msgsRes.data ?? []) as Message[]);
      setNotes((notesRes.data ?? []) as InternalNote[]);

      // Mark unread visitor messages as read when the admin opens the conversation
      const unreadIds = ((msgsRes.data ?? []) as Message[])
        .filter((m) => m.sender_type === "visitor" && !m.read_at)
        .map((m) => m.id);
      if (unreadIds.length > 0) {
        await supabase
          .from("messages")
          .update({ read_at: new Date().toISOString() } as never)
          .in("id", unreadIds);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load conversation",
      );
    } finally {
      setLoading(false);
    }
  }, [conversationId]);

  useEffect(() => {
    fetchAll();

    if (!conversationId || !isSupabaseConfigured()) return;

    const supabase = createClient();
    const channelId = `admin-conv-${conversationId}-${Math.random().toString(36).slice(2, 10)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newMsg = payload.new as Message;
          setMessages((prev) =>
            prev.some((m) => m.id === newMsg.id) ? prev : [...prev, newMsg],
          );
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "conversations",
          filter: `id=eq.${conversationId}`,
        },
        (payload) => {
          setConversation(payload.new as Conversation);
        },
      )
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "internal_notes",
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload) => {
          const newNote = payload.new as InternalNote;
          setNotes((prev) =>
            prev.some((n) => n.id === newNote.id) ? prev : [...prev, newNote],
          );
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [conversationId, fetchAll]);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    if (!isSupabaseConfigured()) return {};
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) return {};
    return { Authorization: `Bearer ${session.access_token}` };
  }, []);

  const sendMessage = useCallback(
    async (content: string) => {
      if (!conversationId || !content.trim()) return;
      const headers = await getAuthHeaders();
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          conversationId,
          content: content.trim(),
          senderType: "admin",
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to send message");
      }
      await fetchAll();
    },
    [conversationId, getAuthHeaders, fetchAll],
  );

  const addNote = useCallback(
    async (content: string) => {
      if (!conversationId || !content.trim()) return;
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/conversations/${conversationId}/notes`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ content: content.trim() }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to add note");
      }
      await fetchAll();
    },
    [conversationId, getAuthHeaders, fetchAll],
  );

  const updateStatus = useCallback(
    async (status: ConversationStatus, mode?: Conversation["mode"]) => {
      if (!conversationId) return;
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/conversations/${conversationId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ status, ...(mode ? { mode } : {}) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to update conversation");
      }
      await fetchAll();
    },
    [conversationId, getAuthHeaders, fetchAll],
  );

  const assignAdmin = useCallback(
    async (adminId: string, force: boolean = false) => {
      if (!conversationId) return;
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/conversations/${conversationId}/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({ adminId, force }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || "Failed to assign admin");
      }
      await fetchAll();
    },
    [conversationId, getAuthHeaders, fetchAll],
  );

  const resolve = useCallback(async () => {
    if (!conversationId) return;
    const headers = await getAuthHeaders();
    const res = await fetch(`/api/conversations/${conversationId}/resolve`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...headers },
    });
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      throw new Error(data.error || "Failed to resolve conversation");
    }
    await fetchAll();
  }, [conversationId, getAuthHeaders, fetchAll]);

  return {
    conversation,
    messages,
    notes,
    loading,
    error,
    sendMessage,
    addNote,
    updateStatus,
    assignAdmin,
    resolve,
    refetch: fetchAll,
  };
}
