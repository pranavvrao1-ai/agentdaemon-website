import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { isNonEmptyString, isUuid, parseJsonBody, truncate, validationError } from "@/lib/validation";

type RouteParams = { params: Promise<{ id: string }> };

/**
 * GET /api/conversations/[id]/notes
 * Admin only: list internal notes for a conversation.
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { id } = await params;
    if (!isUuid(id)) {
      return validationError({ id: "Invalid conversation ID" });
    }

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("internal_notes")
      .select("*, profiles(id, name, display_name)")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: "Failed to load notes" }, { status: 500 });
    }

    return NextResponse.json({ notes: data ?? [] });
  } catch (err) {
    console.error("GET /api/conversations/[id]/notes error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/conversations/[id]/notes
 * Admin only: add an internal note to a conversation.
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { id } = await params;
    if (!isUuid(id)) {
      return validationError({ id: "Invalid conversation ID" });
    }

    const body = await parseJsonBody<{ content?: unknown }>(request);
    if (!body || !isNonEmptyString(body.content)) {
      return validationError({ content: "Note content is required" });
    }

    const supabase = createServerClient();
    const { data: note, error } = await supabase
      .from("internal_notes")
      .insert({
        conversation_id: id,
        admin_id: auth.user.id,
        content: truncate(body.content.trim(), 4000),
      })
      .select("*")
      .single();

    if (error || !note) {
      return NextResponse.json({ error: "Failed to create note" }, { status: 500 });
    }

    return NextResponse.json({ note }, { status: 201 });
  } catch (err) {
    console.error("POST /api/conversations/[id]/notes error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
