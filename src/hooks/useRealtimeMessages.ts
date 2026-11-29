'use client';
// ---------------------------------------------------------------------------
// useRealtimeMessages – subscribes to Supabase Realtime for incoming messages
// and conversation mode changes.
// ---------------------------------------------------------------------------

import { useEffect, useRef } from 'react';
import type { Message } from '@/types/chat';

/**
 * Subscribes to the Supabase Realtime channel for a conversation.
 * Falls back gracefully when Supabase is not configured.
 */
export function useRealtimeMessages(
  conversationId: string | null,
  onMessage: (msg: Message) => void,
  onModeChange?: (mode: 'ai' | 'waiting_human' | 'human') => void,
) {
  const channelRef = useRef<ReturnType<any> | null>(null);

  useEffect(() => {
    if (!conversationId) return;

    let supabase: ReturnType<typeof import('@/lib/supabase/client').createClient> | null = null;

    try {
      // Dynamic import so the widget still loads when @supabase/ssr is missing.
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const { createClient } = require('@/lib/supabase/client');
      supabase = createClient();
    } catch {
      // Supabase not available – skip realtime.
      return;
    }

    if (!supabase) return;

    // ---- messages channel (Broadcast for visitor-safe delivery + postgres_changes)
    const channel = (supabase as any)
      .channel(`chat:${conversationId}`)
      .on(
        'broadcast',
        { event: 'new_message' },
        ({ payload }: { payload: Record<string, unknown> }) => {
          if (!payload || payload.sender_type === 'visitor') return;
          onMessage({
            id: payload.id as string,
            conversation_id: payload.conversation_id as string,
            sender_type: payload.sender_type as Message['sender_type'],
            sender_name: (payload.sender_name as string) ?? undefined,
            content: payload.content as string,
            created_at: payload.created_at as string,
            status: 'sent',
          });
        },
      )
      .on(
        'broadcast',
        { event: 'mode_change' },
        ({ payload }: { payload: { mode?: string } }) => {
          const newMode = payload?.mode;
          if (onModeChange && (newMode === 'ai' || newMode === 'waiting_human' || newMode === 'human')) {
            onModeChange(newMode);
          }
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`,
        },
        (payload: { new: Record<string, unknown> }) => {
          const row = payload.new;
          // Skip messages sent by the visitor (we already show those optimistically)
          if (row.sender_type === 'visitor') return;
          onMessage({
            id: row.id as string,
            conversation_id: row.conversation_id as string,
            sender_type: row.sender_type as Message['sender_type'],
            sender_name: (row.sender_name as string) ?? undefined,
            content: row.content as string,
            created_at: row.created_at as string,
            status: 'sent',
          });
        },
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'conversations',
          filter: `id=eq.${conversationId}`,
        },
        (payload: { new: Record<string, unknown> }) => {
          const newMode = payload.new.mode as string;
          if (onModeChange && (newMode === 'ai' || newMode === 'waiting_human' || newMode === 'human')) {
            onModeChange(newMode);
          }
        },
      )
      .subscribe();

    channelRef.current = channel;

    return () => {
      if (channelRef.current) {
        (supabase as any).removeChannel(channelRef.current);
        channelRef.current = null;
      }
    };
  }, [conversationId, onMessage, onModeChange]);
}
