import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin, validateSessionToken } from "@/lib/auth";
import { handleCorsOptions, withCors } from "@/lib/cors";
import { isUuid, validationError } from "@/lib/validation";

type RouteParams = { params: Promise<{ id: string }> };

export function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

/**
 * GET /api/conversations/[id]/messages
 * Fetch messages for a conversation (supports `after` cursor ISO timestamp).
 */
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const { id } = await params;
    if (!isUuid(id)) {
      return validationError({ id: "Invalid conversation ID" });
    }

    const authHeader = request.headers.get("authorization");
    const sessionToken = request.headers.get("x-session-token");

    if (authHeader?.startsWith("Bearer ")) {
      const auth = await requireAdmin(request);
      if (!auth.authenticated) return auth.response;
    } else if (sessionToken) {
      const session = await validateSessionToken(sessionToken);
      if (!session || session.conversation_id !== id) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
    } else {
      return NextResponse.json({ error: "Authentication required" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const after = searchParams.get("after");

    const supabase = createServerClient();
    let query = supabase
      .from("messages")
      .select("*")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });

    if (after) {
      query = query.gt("created_at", after);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: "Failed to load messages" }, { status: 500 });
    }

    return withCors(request, NextResponse.json({ messages: data ?? [] }));
  } catch (err) {
    console.error("GET /api/conversations/[id]/messages error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
