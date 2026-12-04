import { NextRequest, NextResponse } from "next/server";
import { broadcastToConversation, createServerClient } from "@/lib/supabase/server";
import { requireAdmin, validateSessionToken } from "@/lib/auth";
import { handleCorsOptions, withCors } from "@/lib/cors";
import { dispatchPushNotifications } from "@/lib/push";
import { isEmail, isUuid, parseJsonBody, truncate, validationError } from "@/lib/validation";

type RouteParams = { params: Promise<{ id: string }> };

export function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

/**
 * POST /api/conversations/[id]/takeover
 * - Admin (Bearer token): switches conversation to `human` mode and assigns to requesting admin.
 *   Prevents silent overwrite if already assigned to another admin unless `force: true`.
 * - Visitor (`sessionToken` in body or `x-session-token` header): requests human support,
 *   updates optional visitorName/visitorEmail, and switches to `waiting_human` mode.
 */
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return withCors(request, validationError({ id: "Invalid conversation ID" }));
    }

    const authHeader = request.headers.get("authorization");
    const body = await parseJsonBody<{
      sessionToken?: unknown;
      visitorName?: unknown;
      visitorEmail?: unknown;
      force?: unknown;
    }>(request);

    const supabase = createServerClient();

    // ------------------------------------------------------------------
    // Case 1: Admin takeover
    // ------------------------------------------------------------------
    if (authHeader?.startsWith("Bearer ")) {
      const auth = await requireAdmin(request);
      if (!auth.authenticated) return withCors(request, auth.response);

      const { data: existing } = await supabase
        .from("conversations")
        .select("id, assigned_admin_id, mode, status")
        .eq("id", id)
        .single();

      if (!existing) {
        return withCors(request, NextResponse.json({ error: "Conversation not found" }, { status: 404 }));
      }

      const force = body?.force === true;
      if (
        existing.assigned_admin_id &&
        existing.assigned_admin_id !== auth.user.id &&
        !force
      ) {
        return withCors(
          request,
          NextResponse.json(
            {
              error: "Conversation is already assigned to another administrator",
              assignedAdminId: existing.assigned_admin_id,
            },
            { status: 409 },
          ),
        );
      }

      const { data: conversation, error } = await supabase
        .from("conversations")
        .update({
          mode: "human",
          status: "assigned",
          assigned_admin_id: auth.user.id,
        })
        .eq("id", id)
        .select("*")
        .single();

      if (error || !conversation) {
        return withCors(request, NextResponse.json({ error: "Conversation not found" }, { status: 404 }));
      }

      await supabase.from("conversation_events").insert({
        conversation_id: id,
        actor_id: auth.user.id,
        event_type: "human_takeover",
        metadata: {
          adminName: auth.user.display_name || auth.user.name,
          previousAdminId: existing.assigned_admin_id,
        },
      });

      await broadcastToConversation(id, "mode_change", { mode: "human" });
      return withCors(request, NextResponse.json({ conversation }));
    }

    // ------------------------------------------------------------------
    // Case 2: Visitor human-support request
    // ------------------------------------------------------------------
    const sessionToken =
      typeof body?.sessionToken === "string"
        ? body.sessionToken
        : request.headers.get("x-session-token");

    const session = await validateSessionToken(sessionToken);
    if (!session || session.conversation_id !== id) {
      return withCors(
        request,
        NextResponse.json({ error: "Authentication or valid sessionToken required" }, { status: 401 }),
      );
    }

    const visitorName =
      body && typeof body.visitorName === "string" && body.visitorName.trim()
        ? truncate(body.visitorName.trim(), 120)
        : session.visitor_name;
    const visitorEmail =
      body && isEmail(body.visitorEmail)
        ? truncate(body.visitorEmail.trim().toLowerCase(), 200)
        : session.visitor_email;

    if (visitorName !== session.visitor_name || visitorEmail !== session.visitor_email) {
      await supabase
        .from("visitor_sessions")
        .update({ visitor_name: visitorName, visitor_email: visitorEmail })
        .eq("id", session.id);
    }

    const { data: conversation, error } = await supabase
      .from("conversations")
      .update({
        mode: "waiting_human",
        status: "waiting",
        visitor_name: visitorName,
        visitor_email: visitorEmail,
      })
      .eq("id", id)
      .select("*")
      .single();

    if (error || !conversation) {
      return withCors(request, NextResponse.json({ error: "Conversation not found" }, { status: 404 }));
    }

    await supabase.from("conversation_events").insert({
      conversation_id: id,
      actor_id: session.id,
      event_type: "escalation_requested",
      metadata: { visitorName, visitorEmail, trigger: "visitor_button" },
    });

    await broadcastToConversation(id, "mode_change", { mode: "waiting_human" });
    await dispatchPushNotifications({
      conversationId: id,
      productSource: conversation.product_source ?? "agentdaemon",
      eventType: "human_request",
      visitorName,
      assignedAdminId: conversation.assigned_admin_id,
    });
    return withCors(request, NextResponse.json({ conversation }));
  } catch (err) {
    console.error("POST /api/conversations/[id]/takeover error:", err);
    return withCors(request, NextResponse.json({ error: "Internal server error" }, { status: 500 }));
  }
}
