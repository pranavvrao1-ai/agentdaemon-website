import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";

/**
 * GET /api/admin/team
 * Admin only: list all admin/agent profiles.
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, name, email, role, display_name, created_at")
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json({ error: "Failed to load team members" }, { status: 500 });
    }

    return NextResponse.json({ team: data ?? [] });
  } catch (err) {
    console.error("GET /api/admin/team error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
