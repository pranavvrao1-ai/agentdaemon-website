import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { handleCorsOptions, withCors } from "@/lib/cors";
import { resolveProductSource } from "@/lib/products";
import {
  isGateHubAnalyticsPath,
  isGateHubSessionId,
  sanitizeGateHubReferrer,
  sanitizeGateHubUtmSource,
} from "@/lib/gatehub-analytics";
import { checkDistributedRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { isNonEmptyString, parseJsonBody, truncate } from "@/lib/validation";

const BOT_UA_RE = /\b(bot|crawler|spider|headless|slurp|curl|wget|python-requests|go-http-client|lighthouse)\b/i;
function parseDeviceType(ua: string): "desktop" | "tablet" | "mobile" {
  if (/iPad|Tablet|PlayBook|Silk/i.test(ua)) return "tablet";
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return "mobile";
  return "desktop";
}

function parseBrowser(ua: string): string {
  if (/Edg\//i.test(ua)) return "Edge";
  if (/OPR\/|Opera/i.test(ua)) return "Opera";
  if (/Chrome\/|CriOS\//i.test(ua)) return "Chrome";
  if (/Firefox\/|FxiOS\//i.test(ua)) return "Firefox";
  if (/Safari\//i.test(ua)) return "Safari";
  return "Other";
}

export function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

/**
 * POST /api/analytics/collect
 * Privacy-conscious first-party page-view ingestion across the product ecosystem.
 */
export async function POST(request: NextRequest) {
  try {
    const ua = request.headers.get("user-agent") ?? "";
    if (BOT_UA_RE.test(ua)) {
      return withCors(request, NextResponse.json({ accepted: false, reason: "bot" }));
    }

    const ip =
      request.headers.get("cf-connecting-ip")?.trim() ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";

    const rl = await checkDistributedRateLimit(`analytics:${ip}`, 60, 60_000);
    if (!rl.allowed) {
      return withCors(request, rateLimitResponse(rl));
    }

    const body = await parseJsonBody<{
      sessionId?: unknown;
      path?: unknown;
      referrer?: unknown;
      utmSource?: unknown;
      product?: unknown;
    }>(request);

    if (!body || !isNonEmptyString(body.sessionId)) {
      return withCors(
        request,
        NextResponse.json({ error: "sessionId is required" }, { status: 400 }),
      );
    }

    const resolved = resolveProductSource(request, body.product);

    if (!resolved.ok) {
      return withCors(
        request,
        NextResponse.json({ error: resolved.error }, { status: 403 }),
      );
    }

    const sessionId = body.sessionId.trim();
    if (resolved.product === "gatehub" && !isGateHubSessionId(sessionId)) {
      return withCors(
        request,
        NextResponse.json({ error: "GateHub analytics requires a privacy-safe session ID" }, { status: 400 }),
      );
    }

    const rawPath = isNonEmptyString(body.path) ? body.path.trim() : "/";
    const cleanPath = truncate(rawPath.split("?")[0] || "/", 200);
    if (resolved.product === "gatehub" && !isGateHubAnalyticsPath(cleanPath)) {
      return withCors(
        request,
        NextResponse.json({ error: "GateHub analytics accepts only coarse app sections" }, { status: 400 }),
      );
    }

    const rawReferrer = isNonEmptyString(body.referrer) ? body.referrer.trim() : null;
    const referrer = resolved.product === "gatehub"
      ? sanitizeGateHubReferrer(rawReferrer)
      : rawReferrer ? truncate(rawReferrer, 300) : null;
    const rawUtmSource = isNonEmptyString(body.utmSource) ? body.utmSource.trim() : null;
    const utmSource = resolved.product === "gatehub"
      ? sanitizeGateHubUtmSource(rawUtmSource)
      : rawUtmSource ? truncate(rawUtmSource, 80) : null;
    const country = resolved.product === "gatehub"
      ? null
      : request.headers.get("cf-ipcountry")?.trim() || null;

    const supabase = createServerClient();
    const { error } = await supabase.from("analytics_events").insert({
      product_source: resolved.product,
      session_id: truncate(sessionId, 80),
      path: cleanPath,
      referrer,
      utm_source: utmSource,
      country,
      device_type: parseDeviceType(ua),
      browser: parseBrowser(ua),
    });

    if (error) {
      return withCors(
        request,
        NextResponse.json({ error: "Analytics storage unavailable" }, { status: 503 }),
      );
    }

    return withCors(request, NextResponse.json({ accepted: true }, { status: 201 }));
  } catch {
    return withCors(request, NextResponse.json({ error: "Internal server error" }, { status: 500 }));
  }
}
