import { NextRequest, NextResponse } from "next/server";
import { broadcastToConversation, createServerClient } from "@/lib/supabase/server";
import { requireAdmin, validateSessionToken } from "@/lib/auth";
import { handleCorsOptions, withCors } from "@/lib/cors";
import { dispatchPushNotifications } from "@/lib/push";
import { checkDistributedRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import {
  isNonEmptyString,
  isOneOf,
  isUuid,
  parseJsonBody,
  truncate,
  validationError,
} from "@/lib/validation";
import {
  buildKnowledgeContext,
  buildSystemPrompt,
  ESCALATION_MESSAGE,
  getProvider,
  type ChatMessage,
} from "@/lib/ai";

const MAX_MESSAGE_LENGTH = 4000;
const VISITOR_RATE_LIMIT = 10; // messages per minute per session

const HUMAN_ESCALATION_PATTERNS = [
  /\b(talk|speak|connect|transfer)\s+(to|with)\s+(a\s+)?(human|person|agent|support|someone|team)\b/i,
  /\breal\s+(person|human|agent)\b/i,
  /\bhuman\s+(support|agent|help)\b/i,
];

function wantsHumanEscalation(text: string): boolean {
  return HUMAN_ESCALATION_PATTERNS.some((p) => p.test(text));
}

export function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

/**
 * POST /api/chat
 *
 * Send a message in a conversation (as visitor or admin).
 * - If senderType === "visitor": validates sessionToken, enforces 10 msg/min
 *   rate limit, stores the message, and if conversation mode is "ai" (and AI
 *   is enabled), generates and stores an AI reply.
 * - If senderType === "admin": requires admin auth, stores the message.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await parseJsonBody<{
      conversationId?: unknown;
      sessionToken?: unknown;
      content?: unknown;
      senderType?: unknown;
    }>(request);

    if (!body) {
      return withCors(request, NextResponse.json({ error: "Invalid JSON body" }, { status: 400 }));
    }

    const errors: Record<string, string> = {};
    if (!isUuid(body.conversationId)) {
      errors.conversationId = "Valid conversationId UUID is required";
    }
    if (!isNonEmptyString(body.content)) {
      errors.content = "Message content is required";
    }
    if (!isOneOf(body.senderType, ["visitor", "admin"] as const)) {
      errors.senderType = "senderType must be 'visitor' or 'admin'";
    }
    if (Object.keys(errors).length > 0) {
      return withCors(request, validationError(errors));
    }

    const conversationId = body.conversationId as string;
    const content = truncate((body.content as string).trim(), MAX_MESSAGE_LENGTH);
    const senderType = body.senderType as "visitor" | "admin";
    const supabase = createServerClient();

    // ------------------------------------------------------------------
    // 1. Authenticate caller
    // ------------------------------------------------------------------
    let senderId: string | null = null;
    let senderName: string | null = null;

    if (senderType === "admin") {
      const auth = await requireAdmin(request);
      if (!auth.authenticated) return withCors(request, auth.response);
      senderId = auth.user.id;
      senderName = auth.user.display_name || auth.user.name;
    } else {
      const sessionToken =
        typeof body.sessionToken === "string"
          ? body.sessionToken
          : request.headers.get("x-session-token");

      const session = await validateSessionToken(sessionToken);
      if (!session || session.conversation_id !== conversationId) {
        return withCors(
          request,
          NextResponse.json({ error: "Invalid or mismatched session token" }, { status: 401 }),
        );
      }

      // Rate limit: 10 messages per minute per session (Upstash Redis or in-memory + persistent DB check)
      const rateResult = await checkDistributedRateLimit(
        `chat:${session.session_token}`,
        VISITOR_RATE_LIMIT,
        60_000,
      );
      if (!rateResult.allowed) {
        return withCors(request, rateLimitResponse(rateResult) as unknown as NextResponse);
      }

      const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString();
      const { count: recentMsgCount } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("conversation_id", conversationId)
        .eq("sender_type", "visitor")
        .gte("created_at", oneMinuteAgo);

      if ((recentMsgCount ?? 0) >= VISITOR_RATE_LIMIT) {
        return withCors(
          request,
          rateLimitResponse({
            allowed: false,
            remaining: 0,
            resetInMs: 60_000,
          }) as unknown as NextResponse,
        );
      }

      senderId = session.id;
      senderName = session.visitor_name ?? "Visitor";
    }

    // ------------------------------------------------------------------
    // 2. Fetch conversation
    // ------------------------------------------------------------------
    const { data: conversation, error: convError } = await supabase
      .from("conversations")
      .select("*")
      .eq("id", conversationId)
      .single();

    if (convError || !conversation) {
      return withCors(
        request,
        NextResponse.json({ error: "Conversation not found" }, { status: 404 }),
      );
    }

    if (conversation.status === "resolved") {
      return withCors(
        request,
        NextResponse.json({ error: "Conversation is already resolved" }, { status: 409 }),
      );
    }

    // ------------------------------------------------------------------
    // 3. Insert the incoming message
    // ------------------------------------------------------------------
    const { data: userMessage, error: msgError } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        sender_type: senderType,
        sender_id: senderId,
        sender_name: senderName,
        content,
      })
      .select("*")
      .single();

    if (msgError || !userMessage) {
      return withCors(
        request,
        NextResponse.json({ error: "Failed to store message" }, { status: 500 }),
      );
    }

    // Touch conversation updated_at
    await supabase
      .from("conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", conversationId);

    // ------------------------------------------------------------------
    // 4. If admin sent the message, or conversation is in human mode, stop here
    // ------------------------------------------------------------------
    if (senderType === "admin" || conversation.mode !== "ai") {
      if (senderType === "admin") {
        await broadcastToConversation(conversationId, "new_message", userMessage);
      } else {
        await dispatchPushNotifications({
          conversationId,
          productSource: conversation.product_source ?? "agentdaemon",
          eventType: "new_message",
          visitorName: conversation.visitor_name,
          preview: content,
          assignedAdminId: conversation.assigned_admin_id,
          eventId: `msg-${userMessage.id}`,
        });
      }
      return withCors(
        request,
        NextResponse.json({
          message: userMessage,
          aiMessage: null,
          mode: conversation.mode,
        }),
      );
    }

    // ------------------------------------------------------------------
    // 5. Check for human escalation request
    // ------------------------------------------------------------------
    if (wantsHumanEscalation(content)) {
      await supabase
        .from("conversations")
        .update({ mode: "waiting_human", status: "waiting" })
        .eq("id", conversationId);

      await supabase.from("conversation_events").insert({
        conversation_id: conversationId,
        actor_id: senderId,
        event_type: "escalation_requested",
        metadata: { trigger: "visitor_request" },
      });

      const { data: escalationMsg } = await supabase
        .from("messages")
        .insert({
          conversation_id: conversationId,
          sender_type: "ai",
          sender_id: "ai-assistant",
          sender_name: "Agent Daemon Assistant",
          content: ESCALATION_MESSAGE,
        })
        .select("*")
        .single();

      await broadcastToConversation(conversationId, "mode_change", {
        mode: "waiting_human",
      });

      await dispatchPushNotifications({
        conversationId,
        productSource: conversation.product_source ?? "agentdaemon",
        eventType: "human_request",
        visitorName: conversation.visitor_name,
        preview: content,
        assignedAdminId: conversation.assigned_admin_id,
        eventId: `esc-${userMessage.id}`,
      });

      return withCors(
        request,
        NextResponse.json({
          message: userMessage,
          aiMessage: escalationMsg ?? null,
          mode: "waiting_human",
        }),
      );
    }

    // ------------------------------------------------------------------
    // 6. Check chat settings & generate AI response
    // ------------------------------------------------------------------
    const { data: settings } = await supabase
      .from("chat_settings")
      .select("*")
      .limit(1)
      .single();

    if (settings && !settings.ai_enabled) {
      return withCors(request, NextResponse.json({
        message: userMessage,
        aiMessage: null,
        mode: conversation.mode,
      }));
    }

    // Load recent conversation history for context (last 20 messages)
    const { data: history } = await supabase
      .from("messages")
      .select("sender_type, content")
      .eq("conversation_id", conversationId)
      .order("created_at", { ascending: true })
      .limit(20);

    const knowledgeContext = await buildKnowledgeContext();
    const systemPrompt = buildSystemPrompt(
      knowledgeContext,
      conversation.product_source ?? "agentdaemon",
    );

    const chatMessages: ChatMessage[] = [
      { role: "system", content: systemPrompt },
      ...(history ?? []).map((m) => ({
        role: (m.sender_type === "visitor" ? "user" : "assistant") as
          | "user"
          | "assistant",
        content: m.content,
      })),
    ];

    const provider = getProvider();
    let aiContent: string;
    let aiUsage: { promptTokens: number; completionTokens: number; totalTokens: number } | undefined;
    let aiDegraded = false;

    try {
      const aiResult = await provider.generateResponse(chatMessages, {
        model: process.env.AI_MODEL?.trim() || settings?.ai_model || undefined,
      });
      aiContent = aiResult.content;
      aiUsage = aiResult.usage;
    } catch (aiErr) {
      aiDegraded = true;
      console.error("[chat] AI provider failure:", aiErr instanceof Error ? aiErr.message : aiErr);
      aiContent =
        "I'm temporarily unable to generate an AI reply right now, but your message has been saved. Would you like to speak with someone from our team?";
    }

    const { data: aiMessage, error: aiMsgError } = await supabase
      .from("messages")
      .insert({
        conversation_id: conversationId,
        sender_type: "ai",
        sender_id: aiDegraded ? "ai-fallback" : provider.name,
        sender_name: "Agent Daemon Assistant",
        content: aiContent,
      })
      .select("*")
      .single();

    if (aiMsgError) {
      return withCors(
        request,
        NextResponse.json(
          { error: "Failed to store AI response" },
          { status: 500 },
        ),
      );
    }

    // Notify admins of new message in AI conversation
    await dispatchPushNotifications({
      conversationId,
      productSource: conversation.product_source ?? "agentdaemon",
      eventType: "new_message",
      visitorName: conversation.visitor_name,
      preview: content,
      assignedAdminId: conversation.assigned_admin_id,
      eventId: `msg-${userMessage.id}`,
    });

    return withCors(
      request,
      NextResponse.json({
        message: userMessage,
        aiMessage,
        mode: conversation.mode,
        usage: aiUsage,
        aiDegraded,
      }),
    );
  } catch (err) {
    console.error("POST /api/chat error:", err);
    return withCors(request, NextResponse.json({ error: "Internal server error" }, { status: 500 }));
  }
}
