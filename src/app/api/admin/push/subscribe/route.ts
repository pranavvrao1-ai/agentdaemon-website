import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { fingerprintEndpoint } from "@/lib/push-receipt";
import { isNonEmptyString, isUuid, parseJsonBody, truncate, validationError } from "@/lib/validation";

/**
 * GET /api/admin/push/subscribe
 * Admin only: list all registered push devices for the current admin.
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("push_subscriptions")
      .select("id, endpoint, device_name, user_agent, created_at, updated_at, last_used_at")
      .eq("admin_id", auth.user.id)
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Failed to load devices" }, { status: 500 });
    }

    const devices = (data ?? []).map((d) => ({
      ...d,
      endpoint_fingerprint: fingerprintEndpoint(d.endpoint),
    }));

    return NextResponse.json({ devices });
  } catch (err) {
    console.error("GET /api/admin/push/subscribe error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/admin/push/subscribe
 * Admin only: register or update a Web Push subscription for the current admin.
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const body = await parseJsonBody<{
      subscription?: {
        endpoint?: unknown;
        keys?: { p256dh?: unknown; auth?: unknown };
      };
      deviceName?: unknown;
    }>(request);

    const sub = body?.subscription;
    if (
      !sub ||
      !isNonEmptyString(sub.endpoint) ||
      !sub.keys ||
      !isNonEmptyString(sub.keys.p256dh) ||
      !isNonEmptyString(sub.keys.auth)
    ) {
      return validationError({ subscription: "Valid PushSubscription JSON is required" });
    }

    const endpoint = sub.endpoint.trim();
    const p256dh = sub.keys.p256dh.trim();
    const authSecret = sub.keys.auth.trim();
    const userAgent = request.headers.get("user-agent") ?? null;
    const deviceName = isNonEmptyString(body?.deviceName)
      ? truncate(body.deviceName.trim(), 120)
      : inferDeviceName(userAgent);

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("push_subscriptions")
      .upsert(
        {
          admin_id: auth.user.id,
          endpoint,
          p256dh,
          auth: authSecret,
          device_name: deviceName,
          user_agent: userAgent ? truncate(userAgent, 300) : null,
        },
        { onConflict: "endpoint" },
      )
      .select("id, endpoint, device_name, user_agent, created_at, updated_at, last_used_at")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Failed to save subscription" }, { status: 500 });
    }

    return NextResponse.json({ device: data }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/push/subscribe error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/push/subscribe?id=<uuid>
 * Admin only: remove one of the current admin's registered push devices.
 */
export async function DELETE(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const endpoint = searchParams.get("endpoint");

    const supabase = createServerClient();
    let query = supabase
      .from("push_subscriptions")
      .delete()
      .eq("admin_id", auth.user.id);

    if (id) {
      if (!isUuid(id)) return validationError({ id: "Invalid device ID" });
      query = query.eq("id", id);
    } else if (endpoint) {
      query = query.eq("endpoint", endpoint);
    } else {
      return validationError({ id: "Provide id or endpoint query parameter" });
    }

    const { error } = await query;
    if (error) {
      return NextResponse.json({ error: "Failed to remove device" }, { status: 500 });
    }

    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/admin/push/subscribe error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

function inferDeviceName(ua: string | null): string {
  if (!ua) return "Unknown Device";
  if (/iPhone/i.test(ua)) return "iPhone (Safari PWA)";
  if (/iPad/i.test(ua)) return "iPad (Safari PWA)";
  if (/Android/i.test(ua)) return "Android Device";
  if (/Windows/i.test(ua)) return "Windows Browser";
  if (/Macintosh|Mac OS X/i.test(ua)) return "Mac Browser";
  if (/Linux/i.test(ua)) return "Linux Browser";
  return "Web Browser";
}
