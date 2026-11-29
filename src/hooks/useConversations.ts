"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type {
  Conversation,
  ConversationMode,
  ConversationStatus,
} from "@/lib/supabase/types";

export type ConversationWithPreview = Conversation & {
  last_message?: string | null;
  unread_count?: number;
};

export type ConversationsFilter = {
  status?: ConversationStatus;
  mode?: ConversationMode;
  assignedTo?: string;
};

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function useConversations(filter?: ConversationsFilter) {
  const [conversations, setConversations] = useState<ConversationWithPreview[]>(
    [],
  );
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const statusFilter = filter?.status;
  const modeFilter = filter?.mode;
  const assignedToFilter = filter?.assignedTo;

  const fetchConversations = useCallback(async () => {
    if (!isSupabaseConfigured()) {
      setConversations([]);
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      let query = supabase
        .from("conversations")
        .select("*")
        .order("updated_at", { ascending: false });

      if (statusFilter) {
        query = query.eq("status", statusFilter);
      }
      if (modeFilter) {
        query = query.eq("mode", modeFilter);
      }
      if (assignedToFilter) {
        query = query.eq("assigned_admin_id", assignedToFilter);
      }

      const { data, error: fetchError } = await query;
      if (fetchError) {
        setError(fetchError.message);
        setLoading(false);
        return;
      }

      const rows = (data ?? []) as Conversation[];
      if (rows.length === 0) {
        setConversations([]);
        setError(null);
        setLoading(false);
        return;
      }

      const ids = rows.map((c) => c.id);
      const { data: recentMsgs } = await supabase
        .from("messages")
        .select("conversation_id, content, sender_type, read_at, created_at")
        .in("conversation_id", ids)
        .order("created_at", { ascending: false });

      const lastMsgByConv = new Map<string, string>();
      const unreadByConv = new Map<string, number>();

      if (recentMsgs) {
        for (const m of recentMsgs as Array<{
          conversation_id: string;
          content: string;
          sender_type: string;
          read_at: string | null;
        }>) {
          if (!lastMsgByConv.has(m.conversation_id)) {
            lastMsgByConv.set(m.conversation_id, m.content);
          }
          if (m.sender_type === "visitor" && !m.read_at) {
            unreadByConv.set(
              m.conversation_id,
              (unreadByConv.get(m.conversation_id) ?? 0) + 1,
            );
          }
        }
      }

      const enriched: ConversationWithPreview[] = rows.map((c) => ({
        ...c,
        last_message: lastMsgByConv.get(c.id) ?? null,
        unread_count: unreadByConv.get(c.id) ?? 0,
      }));

      setConversations(enriched);
      setError(null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to load conversations",
      );
    } finally {
      setLoading(false);
    }
  }, [statusFilter, modeFilter, assignedToFilter]);

  useEffect(() => {
    fetchConversations();

    if (!isSupabaseConfigured()) return;

    const supabase = createClient();
    const channelId = `admin-conversations-list-${Math.random().toString(36).slice(2, 10)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "conversations" },
        () => {
          fetchConversations();
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        () => {
          fetchConversations();
        },
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchConversations]);

  return {
    conversations,
    loading,
    error,
    refetch: fetchConversations,
  };
}
