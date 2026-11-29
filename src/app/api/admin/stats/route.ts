import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

/**
 * GET /api/admin/stats
 * Admin only: returns dashboard summary counts.
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const supabase = createServerClient();

    const [
      { count: totalConversations },
      { count: activeConversations },
      { count: waitingHuman },
      { count: resolvedConversations },
      { count: totalMessages },
    ] = await Promise.all([
      supabase.from("conversations").select("*", { count: "exact", head: true }),
      supabase
        .from("conversations")
        .select("*", { count: "exact", head: true })
        .eq("status", "active"),
      supabase
        .from("conversations")
        .select("*", { count: "exact", head: true })
        .eq("mode", "waiting_human"),
      supabase
        .from("conversations")
        .select("*", { count: "exact", head: true })
        .eq("status", "resolved"),
      supabase.from("messages").select("*", { count: "exact", head: true }),
    ]);

    return NextResponse.json({
      stats: {
        totalConversations: totalConversations ?? 0,
        activeConversations: activeConversations ?? 0,
        waitingHuman: waitingHuman ?? 0,
        resolvedConversations: resolvedConversations ?? 0,
        totalMessages: totalMessages ?? 0,
      },
    });
  } catch (err) {
    console.error("GET /api/admin/stats error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
