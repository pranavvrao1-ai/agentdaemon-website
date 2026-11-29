import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { isUuid, validationError } from "@/lib/validation";

type RouteParams = { params: Promise<{ id: string }> };

/**
 * POST /api/conversations/[id]/resolve
 * Admin only: mark a conversation as resolved.
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { id } = await params;
    if (!isUuid(id)) {
      return validationError({ id: "Invalid conversation ID" });
    }

    const supabase = createServerClient();

    const { data: conversation, error } = await supabase
      .from("conversations")
      .update({
        status: "resolved",
        resolved_at: new Date().toISOString(),
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    await supabase.from("conversation_events").insert({
      conversation_id: id,
      actor_id: auth.user.id,
      event_type: "conversation_resolved",
      metadata: { resolvedBy: auth.user.id },
    });

    return NextResponse.json({ conversation });
  } catch (err) {
    console.error("POST /api/conversations/[id]/resolve error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
