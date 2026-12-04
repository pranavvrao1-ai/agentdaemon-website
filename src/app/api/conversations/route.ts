import { NextRequest, NextResponse } from "next/server";
import { nanoid } from "nanoid";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { handleCorsOptions, withCors } from "@/lib/cors";
import { isProductSource, resolveProductSource } from "@/lib/products";
import { dispatchPushNotifications } from "@/lib/push";
import { checkDistributedRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { isEmail, isOneOf, parseJsonBody, truncate } from "@/lib/validation";

export function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

/**
 * GET /api/conversations
 * Admin only: list conversations with optional filters (status, mode, assigned_admin_id, search).
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status");
    const mode = searchParams.get("mode");
    const assignedTo = searchParams.get("assignedTo");
    const product = searchParams.get("product");
    const limitParam = Number(searchParams.get("limit") ?? "50");
    const offsetParam = Number(searchParams.get("offset") ?? "0");

    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 100) : 50;
    const offset = Number.isFinite(offsetParam) ? Math.max(offsetParam, 0) : 0;

    const supabase = createServerClient();
    let query = supabase
      .from("conversations")
      .select("*", { count: "exact" })
      .order("updated_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (status && isOneOf(status, ["active", "waiting", "assigned", "resolved"] as const)) {
      query = query.eq("status", status);
    }
    if (mode && isOneOf(mode, ["ai", "waiting_human", "human"] as const)) {
      query = query.eq("mode", mode);
    }
    if (assignedTo) {
      query = query.eq("assigned_admin_id", assignedTo);
    }
    if (product && isProductSource(product)) {
      query = query.eq("product_source", product);
    }

    const { data, error, count } = await query;

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch conversations" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      conversations: data ?? [],
      total: count ?? 0,
      limit,
      offset,
    });
  } catch (err) {
    console.error("GET /api/conversations error:", err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}

/**
 * POST /api/conversations
 * Public: create a new visitor conversation and return a cryptographically secure sessionToken.
 */
export async function POST(request: NextRequest) {
  try {
    // Distributed IP-based rate limit: max 10 new conversations per minute per IP
    const ip =
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const rateResult = await checkDistributedRateLimit(`create-conv:${ip}`, 10, 60_000);
    if (!rateResult.allowed) {
      return withCors(request, rateLimitResponse(rateResult) as unknown as NextResponse);
    }

    const body = await parseJsonBody<{
      visitorName?: unknown;
      visitorEmail?: unknown;
      visitorId?: unknown;
      product?: unknown;
      metadata?: unknown;
    }>(request);

    const originCheck = resolveProductSource(request, body?.product);
    if (!originCheck.ok) {
      return withCors(
        request,
        NextResponse.json({ error: originCheck.error }, { status: 403 }),
      );
    }
    const productSource = originCheck.product;

    const visitorName =
      body && typeof body.visitorName === "string" && body.visitorName.trim()
        ? truncate(body.visitorName.trim(), 120)
        : null;
    const visitorEmail =
      body && isEmail(body.visitorEmail)
        ? truncate(body.visitorEmail.trim().toLowerCase(), 200)
        : null;
    const visitorId =
      body && typeof body.visitorId === "string" && body.visitorId.trim()
        ? truncate(body.visitorId.trim(), 120)
        : null;
    const clientMetadata =
      body && body.metadata && typeof body.metadata === "object" && !Array.isArray(body.metadata)
        ? (body.metadata as Record<string, unknown>)
        : {};
    const metadata = productSource === "gatehub"
      ? { url: "https://samuel777822.github.io/GateHub/" }
      : clientMetadata;

    const supabase = createServerClient();

    // Create conversation
    const { data: conversation, error: convError } = await supabase
      .from("conversations")
      .insert({
        visitor_id: visitorId,
        visitor_name: visitorName,
        visitor_email: visitorEmail,
        product_source: productSource,
        status: "active",
        mode: "ai",
        metadata,
      })
      .select("*")
      .single();

    if (convError || !conversation) {
      return withCors(
        request,
        NextResponse.json({ error: "Failed to create conversation" }, { status: 500 }),
      );
    }

    // Generate cryptographically secure session token (32 chars via nanoid)
    const sessionToken = nanoid(32);

    const { data: session, error: sessionError } = await supabase
      .from("visitor_sessions")
      .insert({
        conversation_id: conversation.id,
        session_token: sessionToken,
        visitor_name: visitorName,
        visitor_email: visitorEmail,
        metadata,
      })
      .select("*")
      .single();

    if (sessionError || !session) {
      return withCors(
        request,
        NextResponse.json({ error: "Failed to create visitor session" }, { status: 500 }),
      );
    }

    // Record creation event
    await supabase.from("conversation_events").insert({
      conversation_id: conversation.id,
      actor_id: session.id,
      event_type: "conversation_created",
      metadata: { visitorName, visitorEmail },
    });

    // Fetch chat settings for welcome message / suggested questions
    const { data: settings } = await supabase
      .from("chat_settings")
      .select("welcome_message, suggested_questions, ai_enabled")
      .limit(1)
      .single();

    await dispatchPushNotifications({
      conversationId: conversation.id,
      productSource,
      eventType: "new_conversation",
      visitorName,
    });

    return withCors(
      request,
      NextResponse.json(
        {
          conversation,
          sessionToken,
          settings: settings ?? {
            welcome_message:
              "Hi there! I'm the Agent Daemon assistant. How can I help you today?",
            suggested_questions: [
              "What is Agent Daemon?",
              "How does Arbiter work?",
              "How can I get started?",
            ],
            ai_enabled: true,
          },
        },
        { status: 201 },
      ),
    );
  } catch (err) {
    console.error("POST /api/conversations error:", err);
    return withCors(request, NextResponse.json({ error: "Internal server error" }, { status: 500 }));
  }
}
