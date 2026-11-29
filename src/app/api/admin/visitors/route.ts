import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

/**
 * GET /api/admin/visitors
 * Admin only: list visitor sessions with conversation metadata.
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { searchParams } = new URL(request.url);
    const limitParam = Number(searchParams.get("limit") ?? "50");
    const offsetParam = Number(searchParams.get("offset") ?? "0");
    const limit = Number.isFinite(limitParam) ? Math.min(Math.max(limitParam, 1), 100) : 50;
    const offset = Number.isFinite(offsetParam) ? Math.max(offsetParam, 0) : 0;

    const supabase = createServerClient();
    const { data, error, count } = await supabase
      .from("visitor_sessions")
      .select("*, conversations(id, status, mode, created_at, updated_at)", {
        count: "exact",
      })
      .order("last_seen_at", { ascending: false })
      .range(offset, offset + limit - 1);

    if (error) {
      return NextResponse.json({ error: "Failed to load visitors" }, { status: 500 });
    }

    return NextResponse.json({
      visitors: data ?? [],
      total: count ?? 0,
      limit,
      offset,
    });
  } catch (err) {
    console.error("GET /api/admin/visitors error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
