import { NextRequest, NextResponse } from "next/server";
import { broadcastToConversation, createServerClient } from "@/lib/supabase/server";
import type { ConversationUpdate } from "@/lib/supabase/types";
import { requireAdmin, validateSessionToken } from "@/lib/auth";
import { handleCorsOptions, withCors } from "@/lib/cors";
import { isOneOf, isUuid, parseJsonBody, validationError } from "@/lib/validation";

type RouteParams = { params: Promise<{ id: string }> };

export function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

/**
 * GET /api/conversations/[id]
 * Returns conversation + messages.
 * Accessible by an admin (Bearer token) or the owning visitor (x-session-token header).
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return withCors(request, validationError({ id: "Invalid conversation ID" }));
    }

    const authHeader = request.headers.get("authorization");
    const sessionToken = request.headers.get("x-session-token");

    if (authHeader?.startsWith("Bearer ")) {
      const auth = await requireAdmin(request);
      if (!auth.authenticated) return withCors(request, auth.response);
    } else if (sessionToken) {
      const session = await validateSessionToken(sessionToken);
      if (!session || session.conversation_id !== id) {
        return withCors(request, NextResponse.json({ error: "Unauthorized" }, { status: 401 }));
      }
    } else {
      return withCors(request, NextResponse.json({ error: "Authentication required" }, { status: 401 }));
    }

    const supabase = createServerClient();

    const { data: conversation, error: convError } = await supabase
      .from("conversations")
      .select("*")
      .eq("id", id)
      .single();

    if (convError || !conversation) {
      return withCors(request, NextResponse.json({ error: "Conversation not found" }, { status: 404 }));
    }

    const { data: messages, error: msgError } = await supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });

    if (msgError) {
      return withCors(request, NextResponse.json({ error: "Failed to load messages" }, { status: 500 }));
    }

    return withCors(
      request,
      NextResponse.json({
        conversation,
        messages: messages ?? [],
      }),
    );
  } catch (err) {
    console.error("GET /api/conversations/[id] error:", err);
    return withCors(request, NextResponse.json({ error: "Internal server error" }, { status: 500 }));
  }
}

/**
 * PATCH /api/conversations/[id]
 * Admin only: update conversation status, mode, or assigned_admin_id.
 */
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { id } = await params;
    if (!isUuid(id)) {
      return validationError({ id: "Invalid conversation ID" });
    }

    const body = await parseJsonBody<{
      status?: unknown;
      mode?: unknown;
      assignedAdminId?: unknown;
    }>(request);

    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const updates: ConversationUpdate = {};
    const errors: Record<string, string> = {};

    if (body.status !== undefined) {
      if (!isOneOf(body.status, ["active", "waiting", "assigned", "resolved"] as const)) {
        errors.status = "Invalid status";
      } else {
        updates.status = body.status;
        if (body.status === "resolved") {
          updates.resolved_at = new Date().toISOString();
        }
      }
    }

    if (body.mode !== undefined) {
      if (!isOneOf(body.mode, ["ai", "waiting_human", "human"] as const)) {
        errors.mode = "Invalid mode";
      } else {
        updates.mode = body.mode;
      }
    }

    if (body.assignedAdminId !== undefined) {
      if (body.assignedAdminId === null) {
        updates.assigned_admin_id = null;
      } else if (isUuid(body.assignedAdminId)) {
        updates.assigned_admin_id = body.assignedAdminId;
      } else {
        errors.assignedAdminId = "assignedAdminId must be a UUID or null";
      }
    }

    if (Object.keys(errors).length > 0) {
      return validationError(errors);
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: "No valid fields to update" }, { status: 400 });
    }

    const supabase = createServerClient();
    const { data: conversation, error } = await supabase
      .from("conversations")
      .update(updates)
      .eq("id", id)
      .select("*")
      .single();

    if (error || !conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    await supabase.from("conversation_events").insert({
      conversation_id: id,
      actor_id: auth.user.id,
      event_type: "conversation_updated",
      metadata: updates,
    });

    if (updates.mode) {
      await broadcastToConversation(id, "mode_change", { mode: updates.mode });
    }

    return NextResponse.json({ conversation });
  } catch (err) {
    console.error("PATCH /api/conversations/[id] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * DELETE /api/conversations/[id]
 * Admin only: permanently delete a conversation and its cascaded records.
 */
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { id } = await params;
    if (!isUuid(id)) {
      return validationError({ id: "Invalid conversation ID" });
    }

    const supabase = createServerClient();
    const { error } = await supabase
      .from("conversations")
      .delete()
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: "Failed to delete conversation" }, { status: 500 });
    }

    return NextResponse.json({ deleted: true, id });
  } catch (err) {
    console.error("DELETE /api/conversations/[id] error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
