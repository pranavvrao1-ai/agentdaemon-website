"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  Bot,
  CheckCircle,
  Eye,
  Globe,
  Inbox,
  MessageSquare,
  RefreshCw,
  UserCheck,
  Users,
} from "lucide-react";
import { useAdminFetch } from "@/hooks/useAdminFetch";
import { useGlobalProduct } from "@/components/admin/ProductContext";
import { NotificationBell } from "@/components/admin/NotificationBell";
import type { ProductSource } from "@/lib/products";

type TimeRange = "live" | "24h" | "7d" | "30d";

type AnalyticsResponse = {
  available: boolean;
  summary: {
    liveSessions: number;
    pageViews: number;
    sessions: number;
    openConversations: number;
    waitingConversations: number;
    aiHandled: number;
    humanHandled: number;
    resolvedConversations: number;
  };
  byProduct: Array<{
    product: ProductSource;
    liveSessions: number;
    sessions: number;
    pageViews: number;
    openConversations: number;
  }>;
};

type WebsitesResponse = {
  websites: Array<{
    product: ProductSource;
    name: string;
    domain: string;
    probe: { available: boolean; status: number; latencyMs: number; checkedAt: string };
    activeSessions: number;
    openConversations: number;
  }>;
};

type HealthResponse = {
  recentIncidents: Array<{ id: string }>;
};

export default function AdminOverviewPage() {
  const adminFetch = useAdminFetch();
  const { product } = useGlobalProduct();
  const [range, setRange] = useState<TimeRange>("24h");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analytics, setAnalytics] = useState<AnalyticsResponse | null>(null);
  const [websites, setWebsites] = useState<WebsitesResponse["websites"]>([]);
  const [alertsCount, setAlertsCount] = useState(0);

  const loadOverview = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [aData, wData, hData] = await Promise.all([
        adminFetch<AnalyticsResponse>(`/api/admin/analytics?product=${product}&range=${range}`),
        adminFetch<WebsitesResponse>("/api/admin/websites"),
        adminFetch<HealthResponse>("/api/admin/health"),
      ]);
      setAnalytics(aData);
      setWebsites(wData.websites ?? []);
      setAlertsCount(hData.recentIncidents?.length ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load overview");
    } finally {
      setLoading(false);
    }
  }, [adminFetch, product, range]);

  useEffect(() => {
    loadOverview();
  }, [loadOverview]);

  const s = analytics?.summary;
  const filteredWebsites =
    product === "all" ? websites : websites.filter((w) => w.product === product);

  return (
    <div className="ops-page">
      <header className="ops-header">
        <div>
          <h1 className="ops-title">Command Overview</h1>
          <p className="ops-subtitle">Unified telemetry across AgentDaemon, Incident Agent, Arbiter, and GATE HUB</p>
        </div>
        <div className="ops-header__actions">
          <div className="ops-range-pills" role="group" aria-label="Time range">
            {(["live", "24h", "7d", "30d"] as const).map((r) => (
              <button
                key={r}
                type="button"
                className={`ops-pill ${range === r ? "ops-pill--active" : ""}`}
                onClick={() => setRange(r)}
              >
                {r === "live" ? "Live" : r}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="admin-btn admin-btn--secondary admin-btn--sm"
            onClick={loadOverview}
            disabled={loading}
            aria-label="Refresh overview"
          >
            <RefreshCw size={14} />
          </button>
          <span className="ops-desktop-only">
            <NotificationBell />
          </span>
        </div>
      </header>

      {error && (
        <div className="ops-alert ops-alert--error" role="alert">
          {error}
        </div>
      )}

      <section className="ops-kpi-grid" aria-label="Global statistics">
        <div className="ops-kpi">
          <span className="ops-kpi__label"><Activity size={13} /> Live Sessions</span>
          <strong className="ops-kpi__val">{loading ? "—" : s?.liveSessions ?? 0}</strong>
        </div>
        <div className="ops-kpi">
          <span className="ops-kpi__label"><Users size={13} /> Sessions</span>
          <strong className="ops-kpi__val">{loading ? "—" : s?.sessions ?? 0}</strong>
        </div>
        <div className="ops-kpi">
          <span className="ops-kpi__label"><Eye size={13} /> Page Views</span>
          <strong className="ops-kpi__val">{loading ? "—" : s?.pageViews ?? 0}</strong>
        </div>
        <div className="ops-kpi">
          <span className="ops-kpi__label"><Inbox size={13} /> Open Chats</span>
          <strong className="ops-kpi__val">{loading ? "—" : s?.openConversations ?? 0}</strong>
        </div>
        <div className={`ops-kpi ${(s?.waitingConversations ?? 0) > 0 ? "ops-kpi--warn" : ""}`}>
          <span className="ops-kpi__label"><MessageSquare size={13} /> Waiting Human</span>
          <strong className="ops-kpi__val">{loading ? "—" : s?.waitingConversations ?? 0}</strong>
        </div>
        <div className="ops-kpi">
          <span className="ops-kpi__label"><Bot size={13} /> AI Handled</span>
          <strong className="ops-kpi__val">{loading ? "—" : s?.aiHandled ?? 0}</strong>
        </div>
        <div className="ops-kpi">
          <span className="ops-kpi__label"><UserCheck size={13} /> Human Handled</span>
          <strong className="ops-kpi__val">{loading ? "—" : s?.humanHandled ?? 0}</strong>
        </div>
        <div className="ops-kpi">
          <span className="ops-kpi__label"><CheckCircle size={13} /> Resolved</span>
          <strong className="ops-kpi__val">{loading ? "—" : s?.resolvedConversations ?? 0}</strong>
        </div>
        <div className={`ops-kpi ${alertsCount > 0 ? "ops-kpi--warn" : ""}`}>
          <span className="ops-kpi__label"><AlertTriangle size={13} /> Alerts</span>
          <strong className="ops-kpi__val">{loading ? "—" : alertsCount}</strong>
        </div>
      </section>

      <section aria-label="Product status panels">
        <div className="ops-section-head">
          <h2>Product Status</h2>
          <Link href="/admin/websites" className="ops-link">Manage Websites</Link>
        </div>

        <div className="ops-product-grid">
          {filteredWebsites.map((site) => {
            const pStats = analytics?.byProduct.find((b) => b.product === site.product);
            return (
              <article key={site.product} className={`ops-product-card ops-product-card--${site.product}`}>
                <div className="ops-product-card__head">
                  <div>
                    <h3>{site.name}</h3>
                    <span className="ops-mono">{site.domain}</span>
                  </div>
                  <span className={`ops-status ${site.probe.available ? "ops-status--ok" : "ops-status--down"}`}>
                    {site.probe.available ? `Online · ${site.probe.latencyMs}ms` : "Unavailable"}
                  </span>
                </div>

                <dl className="ops-product-metrics">
                  <div>
                    <dt>Live Sessions</dt>
                    <dd>{pStats?.liveSessions ?? site.activeSessions}</dd>
                  </div>
                  <div>
                    <dt>Traffic ({range})</dt>
                    <dd>{pStats?.pageViews ?? 0}</dd>
                  </div>
                  <div>
                    <dt>Open Chats</dt>
                    <dd>{pStats?.openConversations ?? site.openConversations}</dd>
                  </div>
                  <div>
                    <dt>HTTP</dt>
                    <dd>{site.probe.status || "ERR"}</dd>
                  </div>
                </dl>

                <div className="ops-product-card__actions">
                  <Link href="/admin/conversations" className="admin-btn admin-btn--secondary admin-btn--sm">
                    <MessageSquare size={13} /> Support
                  </Link>
                  <Link href="/admin/websites" className="admin-btn admin-btn--secondary admin-btn--sm">
                    <Globe size={13} /> {site.product === "agentdaemon" ? "Controls" : "Status"}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
