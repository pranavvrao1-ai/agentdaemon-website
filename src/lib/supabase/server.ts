import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./types";

/**
 * Server-side Supabase client for use in API routes.
 * Uses the service-role key — bypasses RLS for admin operations.
 * NEVER import this in client-side code.
 */
export function createServerClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variables",
    );
  }

  return createSupabaseClient<Database>(url, key, {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Supabase client scoped to the caller's auth context via the Authorization
 * header.  Used in API routes that need to respect RLS.
 */
export function createAuthenticatedClient(authHeader: string | null) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!url || !anonKey) {
    throw new Error(
      "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY environment variables",
    );
  }

  return createSupabaseClient<Database>(url, anonKey, {
    global: {
      headers: authHeader ? { Authorization: authHeader } : {},
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });
}

/**
 * Broadcast a realtime event to a conversation's channel (`chat:<id>`) over HTTP.
 * Used by server-side API routes so visitors receive admin replies and mode changes
 * in real time without weakening RLS policies on `messages` or `conversations`.
 */
export async function broadcastToConversation(
  conversationId: string,
  event: "new_message" | "mode_change",
  payload: Record<string, unknown>,
): Promise<void> {
  try {
    const supabase = createServerClient();
    const channel = supabase.channel(`chat:${conversationId}`);
    if (typeof (channel as unknown as { httpSend?: Function }).httpSend === "function") {
      await (channel as unknown as { httpSend: (e: string, p: Record<string, unknown>) => Promise<unknown> }).httpSend(
        event,
        payload,
      );
    }
    await supabase.removeChannel(channel);
  } catch (err) {
    console.error("Realtime broadcast error:", err);
  }
}
