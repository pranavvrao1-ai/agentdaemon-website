import { createClient } from "./client";
import type { Message, Conversation, ConversationEvent } from "./types";
import type { RealtimeChannel, RealtimePostgresChangesPayload } from "@supabase/supabase-js";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

export type MessagePayload = RealtimePostgresChangesPayload<Message>;
export type ConversationPayload = RealtimePostgresChangesPayload<Conversation>;
export type EventPayload = RealtimePostgresChangesPayload<ConversationEvent>;

type Callback<T extends Record<string, unknown>> = (
  payload: RealtimePostgresChangesPayload<T>,
) => void;

/* ------------------------------------------------------------------ */
/* Channel factory helpers                                             */
/* ------------------------------------------------------------------ */

/**
 * Subscribe to new messages in a specific conversation.
 */
export function subscribeToMessages(
  conversationId: string,
  onMessage: Callback<Message>,
): RealtimeChannel {
  const supabase = createClient();

  return supabase
    .channel(`messages:${conversationId}`)
    .on<Message>(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "messages",
        filter: `conversation_id=eq.${conversationId}`,
      },
      onMessage,
    )
    .subscribe();
}

/**
 * Subscribe to conversation status/mode changes (useful for the admin dashboard).
 */
export function subscribeToConversation(
  conversationId: string,
  onChange: Callback<Conversation>,
): RealtimeChannel {
  const supabase = createClient();

  return supabase
    .channel(`conversation:${conversationId}`)
    .on<Conversation>(
      "postgres_changes",
      {
        event: "UPDATE",
        schema: "public",
        table: "conversations",
        filter: `id=eq.${conversationId}`,
      },
      onChange,
    )
    .subscribe();
}

/**
 * Subscribe to ALL conversation changes — for the admin list view.
 */
export function subscribeToAllConversations(
  onChange: Callback<Conversation>,
): RealtimeChannel {
  const supabase = createClient();

  return supabase
    .channel("conversations:all")
    .on<Conversation>(
      "postgres_changes",
      {
        event: "*",
        schema: "public",
        table: "conversations",
      },
      onChange,
    )
    .subscribe();
}

/**
 * Subscribe to conversation events (assignments, takeovers, resolution, etc.).
 */
export function subscribeToConversationEvents(
  conversationId: string,
  onEvent: Callback<ConversationEvent>,
): RealtimeChannel {
  const supabase = createClient();

  return supabase
    .channel(`events:${conversationId}`)
    .on<ConversationEvent>(
      "postgres_changes",
      {
        event: "INSERT",
        schema: "public",
        table: "conversation_events",
        filter: `conversation_id=eq.${conversationId}`,
      },
      onEvent,
    )
    .subscribe();
}

/**
 * Unsubscribe and clean up a channel.
 */
export function unsubscribe(channel: RealtimeChannel): void {
  const supabase = createClient();
  supabase.removeChannel(channel);
}
