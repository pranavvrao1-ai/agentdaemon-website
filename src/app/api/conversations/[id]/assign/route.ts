import { NextRequest, NextResponse } from "next/server";
import { broadcastToConversation, createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { dispatchPushNotifications } from "@/lib/push";
import { isUuid, parseJsonBody, validationError } from "@/lib/validation";

type RouteParams = { params: Promise<{ id: string }> };

/**
 * POST /api/conversations/[id]/assign
 * Admin only: assign a conversation to an admin (defaults to the current admin).
 * Prevents silent overwrite if already assigned to a different admin unless `force: true`.
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { id } = await params;
    if (!isUuid(id)) {
      return validationError({ id: "Invalid conversation ID" });
    }

    const body = await parseJsonBody<{ adminId?: unknown; force?: unknown }>(request);
    const targetAdminId =
      body && body.adminId !== undefined ? body.adminId : auth.user.id;
    const force = body?.force === true;

    if (!isUuid(targetAdminId)) {
      return validationError({ adminId: "Valid adminId UUID is required" });
    }

    const supabase = createServerClient();

    const { data: existing } = await supabase
      .from("conversations")
      .select("id, assigned_admin_id")
      .eq("id", id)
      .single();

    if (!existing) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    if (
      existing.assigned_admin_id &&
      existing.assigned_admin_id !== targetAdminId &&
      !force
    ) {
      return NextResponse.json(
        {
          error: "Conversation is already assigned to another administrator",
          assignedAdminId: existing.assigned_admin_id,
        },
        { status: 409 },
      );
    }

    const { data: conversation, error } = await supabase
      .from("conversations")
      .update({
        assigned_admin_id: targetAdminId,
        status: "assigned",
        mode: "human",
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !conversation) {
      return NextResponse.json({ error: "Conversation not found" }, { status: 404 });
    }

    const isTransfer = Boolean(
      existing.assigned_admin_id && existing.assigned_admin_id !== targetAdminId,
    );

    await supabase.from("conversation_events").insert({
      conversation_id: id,
      actor_id: auth.user.id,
      event_type: isTransfer ? "conversation_transferred" : "conversation_assigned",
      metadata: {
        assignedAdminId: targetAdminId,
        previousAdminId: existing.assigned_admin_id,
      },
    });

    await broadcastToConversation(id, "mode_change", { mode: "human" });
    await dispatchPushNotifications({
      conversationId: id,
      productSource: conversation.product_source ?? "agentdaemon",
      eventType: "assigned",
      visitorName: conversation.visitor_name,
      assignedAdminId: targetAdminId,
      excludeAdminId: auth.user.id,
    });
    return NextResponse.json({ conversation });
  } catch (err) {
    console.error("POST /api/conversations/[id]/assign error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
