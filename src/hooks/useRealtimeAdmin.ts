"use client";

import { useEffect, useState, useRef } from "react";
import { createClient } from "@/lib/supabase/client";
import type { Conversation, Message } from "@/lib/supabase/types";

export type RealtimeAdminCallbacks = {
  onNewConversation?: (conversation: Conversation) => void;
  onConversationUpdate?: (conversation: Conversation) => void;
  onNewMessage?: (message: Message) => void;
};

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}

export function useRealtimeAdmin(callbacks: RealtimeAdminCallbacks) {
  const [isConnected, setIsConnected] = useState(false);
  const callbacksRef = useRef(callbacks);
  callbacksRef.current = callbacks;

  useEffect(() => {
    if (!isSupabaseConfigured()) return;

    const supabase = createClient();
    const channelId = `admin-global-realtime-${Math.random().toString(36).slice(2, 10)}`;
    const channel = supabase
      .channel(channelId)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "conversations" },
        (payload) => {
          callbacksRef.current.onNewConversation?.(
            payload.new as Conversation,
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "UPDATE", schema: "public", table: "conversations" },
        (payload) => {
          callbacksRef.current.onConversationUpdate?.(
            payload.new as Conversation,
          );
        },
      )
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        (payload) => {
          callbacksRef.current.onNewMessage?.(payload.new as Message);
        },
      )
      .subscribe((status) => {
        setIsConnected(status === "SUBSCRIBED");
      });

    return () => {
      supabase.removeChannel(channel);
      setIsConnected(false);
    };
  }, []);

  return { isConnected };
}
