import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { isUuid, validationError } from "@/lib/validation";

type RouteParams = { params: Promise<{ id: string }> };

/**
 * GET /api/conversations/[id]/export
 * Admin only: export a conversation transcript as JSON or plain text (`?format=txt|json`).
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { id } = await params;
    if (!isUuid(id)) {
      return validationError({ id: "Invalid conversation ID" });
    }

    const format = new URL(request.url).searchParams.get("format") ?? "json";
    const supabase = createServerClient();

    const { data: conversation, error: convError } = await supabase
      .from("conversations")
      .select("*")
      .eq("id", id)
      .single();

    if (convError || !conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const { data: messages } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });

    const { data: notes } = await supabase
      .from("internal_notes")
      .select("*")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });

    if (format === "txt") {
      const lines: string[] = [
        `Conversation ID: ${conversation.id}`,
        `Visitor: ${conversation.visitor_name ?? "Anonymous"} (${conversation.visitor_email ?? "no email"})`,
        `Status: ${conversation.status} | Mode: ${conversation.mode}`,
        `Created: ${conversation.created_at}`,
        "---",
        ...(messages ?? []).map(
          (m) => `[${m.created_at}] ${m.sender_name || m.sender_type}: ${m.content}`,
        ),
      ];

      if (notes && notes.length > 0) {
        lines.push("--- Internal Notes ---");
        for (const n of notes) {
          lines.push(`[${n.created_at}] (${n.admin_id}): ${n.content}`);
        }
      }

      return new NextResponse(lines.join("\n"), {
        status: 200,
        headers: {
          "Content-Type": "text/plain; charset=utf-8",
          "Content-Disposition": `attachment; filename="transcript-${id}.txt"`,
        },
      });
    }

    return NextResponse.json({
      conversation,
      messages: messages ?? [],
      internalNotes: notes ?? [],
      exportedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error("GET /api/conversations/[id]/export error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
