import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { parseJsonBody } from "@/lib/validation";

const DEFAULT_PREFS = {
  enabled: true,
  agentdaemon_enabled: true,
  arbiter_enabled: true,
  incident_agent_enabled: true,
  gatehub_enabled: true,
  new_message_enabled: true,
  human_request_enabled: true,
  website_unavailable_enabled: true,
  infra_error_enabled: true,
  unusual_traffic_enabled: true,
  deployment_failed_enabled: true,
  api_degraded_enabled: true,
};

/**
 * GET /api/admin/push/preferences
 * Admin only: fetch the current admin's notification preferences.
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("notification_preferences")
      .select("*")
      .eq("admin_id", auth.user.id)
      .single();

    if (error && error.code !== "PGRST116") {
      return NextResponse.json({ error: "Failed to load preferences" }, { status: 500 });
    }

    return NextResponse.json({
      preferences: data ?? { admin_id: auth.user.id, ...DEFAULT_PREFS },
    });
  } catch (err) {
    console.error("GET /api/admin/push/preferences error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/push/preferences
 * Admin only: update the current admin's notification preferences.
 */
export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const body = await parseJsonBody<Record<string, unknown>>(request);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const allowedKeys = [
      "enabled",
      "agentdaemon_enabled",
      "arbiter_enabled",
      "incident_agent_enabled",
      "gatehub_enabled",
      "new_message_enabled",
      "human_request_enabled",
      "website_unavailable_enabled",
      "infra_error_enabled",
      "unusual_traffic_enabled",
      "deployment_failed_enabled",
      "api_degraded_enabled",
    ] as const;

    const updates: Record<string, boolean> = {};
    for (const key of allowedKeys) {
      if (typeof body[key] === "boolean") {
        updates[key] = body[key] as boolean;
      }
    }

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("notification_preferences")
      .upsert(
        {
          admin_id: auth.user.id,
          ...DEFAULT_PREFS,
          ...updates,
        },
        { onConflict: "admin_id" },
      )
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Failed to save preferences" }, { status: 500 });
    }

    return NextResponse.json({ preferences: data });
  } catch (err) {
    console.error("PATCH /api/admin/push/preferences error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
