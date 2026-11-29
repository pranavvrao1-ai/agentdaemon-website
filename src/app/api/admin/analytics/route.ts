import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createServerClient } from "@/lib/supabase/server";
import { ALL_PRODUCT_SOURCES, isProductSource, type ProductSource } from "@/lib/products";

type RangeKey = "live" | "24h" | "7d" | "30d" | "custom";

function getRangeBounds(range: RangeKey, fromParam: string | null, toParam: string | null) {
  const now = Date.now();
  const toIso = toParam && !Number.isNaN(Date.parse(toParam))
    ? new Date(toParam).toISOString()
    : new Date(now).toISOString();

  if (range === "custom" && fromParam && !Number.isNaN(Date.parse(fromParam))) {
    return { fromIso: new Date(fromParam).toISOString(), toIso };
  }

  const msMap: Record<Exclude<RangeKey, "custom">, number> = {
    live: 15 * 60 * 1000,
    "24h": 24 * 60 * 60 * 1000,
    "7d": 7 * 24 * 60 * 60 * 1000,
    "30d": 30 * 24 * 60 * 60 * 1000,
  };
  const delta = msMap[range === "custom" ? "24h" : range];
  return { fromIso: new Date(now - delta).toISOString(), toIso };
}

function topCounts(map: Map<string, number>, limit = 8) {
  return Array.from(map.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([key, count]) => ({ key, count }));
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { searchParams } = new URL(request.url);
    const productParam = searchParams.get("product");
    const productFilter: ProductSource | null = isProductSource(productParam)
      ? productParam
      : null;

    const rangeParam = (searchParams.get("range") ?? "24h") as RangeKey;
    const range: RangeKey = ["live", "24h", "7d", "30d", "custom"].includes(rangeParam)
      ? rangeParam
      : "24h";

    const { fromIso, toIso } = getRangeBounds(
      range,
      searchParams.get("from"),
      searchParams.get("to"),
    );

    const supabase = createServerClient();
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    let eventsQuery = supabase
      .from("analytics_events")
      .select("product_source, session_id, path, referrer, utm_source, country, device_type, browser, created_at")
      .gte("created_at", fromIso)
      .lte("created_at", toIso)
      .order("created_at", { ascending: true })
      .limit(10000);

    if (productFilter) {
      eventsQuery = eventsQuery.eq("product_source", productFilter);
    }

    let liveQuery = supabase
      .from("analytics_events")
      .select("product_source, session_id")
      .gte("created_at", fiveMinAgo)
      .limit(2000);

    if (productFilter) {
      liveQuery = liveQuery.eq("product_source", productFilter);
    }

    let convQuery = supabase
      .from("conversations")
      .select("id, product_source, status, mode, created_at")
      .limit(2000);

    if (productFilter) {
      convQuery = convQuery.eq("product_source", productFilter);
    }

    const [eventsRes, liveRes, convRes] = await Promise.all([
      eventsQuery,
      liveQuery,
      convQuery,
    ]);

    if (eventsRes.error) {
      return NextResponse.json(
        { error: "Analytics table unavailable (run migration 003)", available: false },
        { status: 200 },
      );
    }

    const events = eventsRes.data ?? [];
    const liveRows = liveRes.data ?? [];
    const convs = convRes.data ?? [];

    const liveSessions = new Set(liveRows.map((r) => r.session_id));
    const sessions = new Set<string>();
    const pages = new Map<string, number>();
    const referrers = new Map<string, number>();
    const sources = new Map<string, number>();
    const devices = new Map<string, number>();
    const browsers = new Map<string, number>();
    const countries = new Map<string, number>();
    const timeline = new Map<string, number>();
    const perProduct = new Map<ProductSource, { views: number; sessions: Set<string>; live: Set<string>; openConvs: number }>();

    for (const p of ALL_PRODUCT_SOURCES) {
      perProduct.set(p, { views: 0, sessions: new Set(), live: new Set(), openConvs: 0 });
    }

    for (const r of liveRows) {
      const bucket = perProduct.get(r.product_source as ProductSource);
      if (bucket) bucket.live.add(r.session_id);
    }

    for (const c of convs) {
      if (c.status !== "resolved") {
        const bucket = perProduct.get((c.product_source ?? "agentdaemon") as ProductSource);
        if (bucket) bucket.openConvs += 1;
      }
    }

    const hourlyMode = range === "live" || range === "24h";

    for (const ev of events) {
      sessions.add(ev.session_id);
      pages.set(ev.path, (pages.get(ev.path) ?? 0) + 1);
      if (ev.referrer) {
        try {
          const host = new URL(ev.referrer).hostname || ev.referrer;
          referrers.set(host, (referrers.get(host) ?? 0) + 1);
        } catch {
          referrers.set(ev.referrer, (referrers.get(ev.referrer) ?? 0) + 1);
        }
      }
      const src = ev.utm_source || (ev.referrer ? "Referral" : "Direct");
      sources.set(src, (sources.get(src) ?? 0) + 1);
      devices.set(ev.device_type || "desktop", (devices.get(ev.device_type || "desktop") ?? 0) + 1);
      browsers.set(ev.browser || "Other", (browsers.get(ev.browser || "Other") ?? 0) + 1);
      countries.set(ev.country || "Unknown", (countries.get(ev.country || "Unknown") ?? 0) + 1);

      const d = new Date(ev.created_at);
      const bucketKey = hourlyMode
        ? `${d.getUTCHours().toString().padStart(2, "0")}:00`
        : ev.created_at.slice(0, 10);
      timeline.set(bucketKey, (timeline.get(bucketKey) ?? 0) + 1);

      const pBucket = perProduct.get(ev.product_source as ProductSource);
      if (pBucket) {
        pBucket.views += 1;
        pBucket.sessions.add(ev.session_id);
      }
    }

    return NextResponse.json({
      available: true,
      range,
      from: fromIso,
      to: toIso,
      summary: {
        liveVisitors: liveSessions.size,
        uniqueVisitors: sessions.size,
        pageViews: events.length,
        sessions: sessions.size,
        openConversations: convs.filter((c) => c.status !== "resolved").length,
        waitingConversations: convs.filter((c) => c.status === "waiting" || c.mode === "waiting_human").length,
        aiHandled: convs.filter((c) => c.mode === "ai" && c.status !== "resolved").length,
        humanHandled: convs.filter((c) => c.mode === "human" && c.status !== "resolved").length,
        resolvedConversations: convs.filter((c) => c.status === "resolved").length,
      },
      byProduct: ALL_PRODUCT_SOURCES.map((p) => {
        const b = perProduct.get(p)!;
        return {
          product: p,
          liveVisitors: b.live.size,
          uniqueVisitors: b.sessions.size,
          pageViews: b.views,
          openConversations: b.openConvs,
        };
      }),
      topPages: topCounts(pages, 8),
      referrers: topCounts(referrers, 8),
      sources: topCounts(sources, 6),
      devices: topCounts(devices, 4),
      browsers: topCounts(browsers, 6),
      countries: topCounts(countries, 8),
      timeline: Array.from(timeline.entries()).map(([label, count]) => ({ label, count })),
    });
  } catch (err) {
    console.error("GET /api/admin/analytics error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
