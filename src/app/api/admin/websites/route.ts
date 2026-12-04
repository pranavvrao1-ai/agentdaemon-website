import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createServerClient } from "@/lib/supabase/server";
import { ALL_PRODUCT_SOURCES, isProductSource, PRODUCT_REGISTRY, type ProductSource } from "@/lib/products";
import { parseJsonBody, truncate, validationError } from "@/lib/validation";
import { recordAuditLog } from "@/lib/audit";

async function probeWebsite(url: string) {
  const start = Date.now();
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: AbortSignal.timeout(4500),
      cache: "no-store",
    });
    return {
      available: res.ok || (res.status >= 200 && res.status < 400),
      status: res.status,
      latencyMs: Date.now() - start,
      ssl: url.startsWith("https://"),
      checkedAt: new Date().toISOString(),
    };
  } catch {
    return {
      available: false,
      status: 0,
      latencyMs: Date.now() - start,
      ssl: url.startsWith("https://"),
      checkedAt: new Date().toISOString(),
    };
  }
}

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const supabase = createServerClient();
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString();

    const [probes, configsRes, liveRes, convRes] = await Promise.all([
      Promise.all(
        ALL_PRODUCT_SOURCES.map(async (p) => {
          const def = PRODUCT_REGISTRY[p];
          const probe = await probeWebsite(def.probeUrl ?? `https://${def.domain}`);
          return [p, probe] as const;
        }),
      ),
      supabase.from("website_configs").select("*"),
      supabase
        .from("analytics_events")
        .select("product_source, session_id")
        .gte("created_at", fiveMinAgo)
        .limit(2000),
      supabase
        .from("conversations")
        .select("product_source, status")
        .neq("status", "resolved")
        .limit(2000),
    ]);

    const probeMap = new Map(probes);
    const configMap = new Map((configsRes.data ?? []).map((c) => [c.product_source, c]));

    const liveCounts = new Map<ProductSource, Set<string>>();
    const openCounts = new Map<ProductSource, number>();
    for (const p of ALL_PRODUCT_SOURCES) {
      liveCounts.set(p, new Set());
      openCounts.set(p, 0);
    }
    for (const row of liveRes.data ?? []) {
      liveCounts.get(row.product_source as ProductSource)?.add(row.session_id);
    }
    for (const row of convRes.data ?? []) {
      const p = (row.product_source ?? "agentdaemon") as ProductSource;
      openCounts.set(p, (openCounts.get(p) ?? 0) + 1);
    }

    const websites = ALL_PRODUCT_SOURCES.map((p) => {
      const def = PRODUCT_REGISTRY[p];
      const probe = probeMap.get(p)!;
      const cfg = configMap.get(p);
      return {
        product: p,
        name: def.name,
        domain: def.domain,
        url: def.probeUrl ?? `https://${def.domain}`,
        probe,
        activeSessions: liveCounts.get(p)?.size ?? 0,
        openConversations: openCounts.get(p) ?? 0,
        remoteConnected: p === "agentdaemon",
        config: cfg ?? {
          product_source: p,
          maintenance_mode: false,
          banner_enabled: false,
          banner_text: "",
          widget_enabled: true,
          feature_flags: {},
          updated_at: null,
        },
      };
    });

    return NextResponse.json({ websites });
  } catch (err) {
    console.error("GET /api/admin/websites error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const body = await parseJsonBody<{
      product?: unknown;
      maintenance_mode?: unknown;
      banner_enabled?: unknown;
      banner_text?: unknown;
      widget_enabled?: unknown;
      feature_flags?: unknown;
    }>(request);

    if (!body || !isProductSource(body.product)) {
      return validationError({ product: "Valid product identifier is required" });
    }
    if (body.product === "gatehub") {
      return NextResponse.json(
        { error: "GATE HUB is hosted independently; website controls are managed in its repository." },
        { status: 409 },
      );
    }

    const updates: {
      product_source: ProductSource;
      updated_by: string;
      maintenance_mode?: boolean;
      banner_enabled?: boolean;
      banner_text?: string;
      widget_enabled?: boolean;
      feature_flags?: Record<string, unknown>;
    } = {
      product_source: body.product,
      updated_by: auth.user.id,
    };

    if (typeof body.maintenance_mode === "boolean") updates.maintenance_mode = body.maintenance_mode;
    if (typeof body.banner_enabled === "boolean") updates.banner_enabled = body.banner_enabled;
    if (typeof body.banner_text === "string") updates.banner_text = truncate(body.banner_text.trim(), 240);
    if (typeof body.widget_enabled === "boolean") updates.widget_enabled = body.widget_enabled;
    if (body.feature_flags && typeof body.feature_flags === "object") {
      updates.feature_flags = body.feature_flags as Record<string, unknown>;
    }

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("website_configs")
      .upsert(updates, { onConflict: "product_source" })
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "Failed to update website configuration" }, { status: 500 });
    }

    await recordAuditLog({
      productSource: body.product,
      actorId: auth.user.id,
      actorName: auth.user.display_name || auth.user.name,
      action: "website_config_updated",
      targetType: "website_configs",
      targetId: body.product,
      result: "success",
      metadata: {
        maintenance_mode: data.maintenance_mode,
        banner_enabled: data.banner_enabled,
        widget_enabled: data.widget_enabled,
      },
    });

    return NextResponse.json({ config: data });
  } catch (err) {
    console.error("PATCH /api/admin/websites error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
