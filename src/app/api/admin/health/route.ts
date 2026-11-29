import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createServerClient } from "@/lib/supabase/server";
import { ALL_PRODUCT_SOURCES, PRODUCT_REGISTRY } from "@/lib/products";
import { getVapidPublicKey } from "@/lib/push";

type ServiceStatus = "healthy" | "degraded" | "unavailable" | "unknown";

async function checkEndpoint(name: string, url: string) {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(4500),
      cache: "no-store",
    });
    const latencyMs = Date.now() - start;
    const status: ServiceStatus =
      res.status >= 500
        ? "unavailable"
        : res.status >= 400
          ? "degraded"
          : latencyMs > 2500
            ? "degraded"
            : "healthy";
    return { name, url, status, httpStatus: res.status, latencyMs };
  } catch {
    return {
      name,
      url,
      status: "unavailable" as ServiceStatus,
      httpStatus: 0,
      latencyMs: Date.now() - start,
    };
  }
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const supabase = createServerClient();
    const dbStart = Date.now();
    const [dbCheck, auditErrorsRes, siteChecks] = await Promise.all([
      supabase.from("profiles").select("id", { count: "exact", head: true }),
      supabase
        .from("audit_logs")
        .select("id, product_source, action, result, created_at")
        .in("result", ["failure", "warning"])
        .order("created_at", { ascending: false })
        .limit(15),
      Promise.all(
        ALL_PRODUCT_SOURCES.map((p) =>
          checkEndpoint(PRODUCT_REGISTRY[p].name, `https://${PRODUCT_REGISTRY[p].domain}`),
        ),
      ),
    ]);
    const dbLatencyMs = Date.now() - dbStart;

    const aiConfigured = Boolean(process.env.AI_API_KEY?.trim());
    const vapidConfigured = Boolean(getVapidPublicKey() && process.env.VAPID_PRIVATE_KEY);
    const redisConfigured = Boolean(
      process.env.UPSTASH_REDIS_REST_URL?.trim() &&
        process.env.UPSTASH_REDIS_REST_TOKEN?.trim(),
    );

    const services = [
      ...siteChecks,
      {
        name: "Supabase Database",
        url: "agentdaemon-support",
        status: (dbCheck.error ? "unavailable" : dbLatencyMs > 1500 ? "degraded" : "healthy") as ServiceStatus,
        httpStatus: dbCheck.error ? 500 : 200,
        latencyMs: dbLatencyMs,
      },
      {
        name: "Gemini AI Engine",
        url: process.env.AI_MODEL || "gemini-3.5-flash-lite",
        status: (aiConfigured ? "healthy" : "unavailable") as ServiceStatus,
        httpStatus: aiConfigured ? 200 : 503,
        latencyMs: 0,
      },
      {
        name: "Web Push (VAPID)",
        url: "FCM / APNs",
        status: (vapidConfigured ? "healthy" : "unavailable") as ServiceStatus,
        httpStatus: vapidConfigured ? 200 : 503,
        latencyMs: 0,
      },
      {
        name: "Distributed Rate Limiter",
        url: redisConfigured ? "Upstash Redis" : "In-memory + DB fallback",
        status: (redisConfigured ? "healthy" : "degraded") as ServiceStatus,
        httpStatus: 200,
        latencyMs: 0,
      },
    ];

    return NextResponse.json({
      checkedAt: new Date().toISOString(),
      services,
      recentIncidents: auditErrorsRes.data ?? [],
    });
  } catch (err) {
    console.error("GET /api/admin/health error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
