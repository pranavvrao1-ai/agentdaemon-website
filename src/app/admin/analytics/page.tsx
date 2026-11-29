"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useAdminFetch } from "@/hooks/useAdminFetch";
import { useGlobalProduct } from "@/components/admin/ProductContext";

type AnalyticsData = {
  available: boolean;
  error?: string;
  range: string;
  summary: {
    liveVisitors: number;
    uniqueVisitors: number;
    pageViews: number;
    sessions: number;
  };
  byProduct: Array<{
    product: string;
    liveVisitors: number;
    uniqueVisitors: number;
    pageViews: number;
    openConversations: number;
  }>;
  topPages: Array<{ key: string; count: number }>;
  referrers: Array<{ key: string; count: number }>;
  sources: Array<{ key: string; count: number }>;
  devices: Array<{ key: string; count: number }>;
  browsers: Array<{ key: string; count: number }>;
  countries: Array<{ key: string; count: number }>;
  timeline: Array<{ label: string; count: number }>;
};

function BreakdownList({ title, items }: { title: string; items: Array<{ key: string; count: number }> }) {
  const max = Math.max(1, ...items.map((i) => i.count));
  return (
    <div className="ops-panel">
      <h3 className="ops-panel__title">{title}</h3>
      {items.length === 0 ? (
        <p className="ops-empty">No recorded events in this period.</p>
      ) : (
        <ul className="ops-bars">
          {items.map((item) => (
            <li key={item.key}>
              <div className="ops-bars__row">
                <span className="ops-bars__label">{item.key}</span>
                <span className="ops-bars__val">{item.count}</span>
              </div>
              <div className="ops-bars__track">
                <div className="ops-bars__fill" style={{ width: `${Math.round((item.count / max) * 100)}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const adminFetch = useAdminFetch();
  const { product } = useGlobalProduct();
  const [range, setRange] = useState<"live" | "24h" | "7d" | "30d">("24h");
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await adminFetch<AnalyticsData>(`/api/admin/analytics?product=${product}&range=${range}`);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load analytics");
    } finally {
      setLoading(false);
    }
  }, [adminFetch, product, range]);

  useEffect(() => {
    load();
  }, [load]);

  const maxTimeline = Math.max(1, ...(data?.timeline ?? []).map((t) => t.count));

  return (
    <div className="ops-page">
      <header className="ops-header">
        <div>
          <h1 className="ops-title">Visitor Intelligence</h1>
          <p className="ops-subtitle">First-party privacy-first traffic &amp; session analytics</p>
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
          <button type="button" className="admin-btn admin-btn--secondary admin-btn--sm" onClick={load} disabled={loading}>
            <RefreshCw size={14} />
          </button>
        </div>
      </header>

      {error && <div className="ops-alert ops-alert--error">{error}</div>}
      {data && !data.available && (
        <div className="ops-alert ops-alert--warn">
          {data.error || "Analytics table is not migrated yet. Apply 003_unified_command_centre.sql in Supabase."}
        </div>
      )}

      <section className="ops-kpi-grid">
        <div className="ops-kpi">
          <span className="ops-kpi__label">Live Visitors</span>
          <strong className="ops-kpi__val">{loading ? "—" : data?.summary.liveVisitors ?? 0}</strong>
        </div>
        <div className="ops-kpi">
          <span className="ops-kpi__label">Unique Visitors</span>
          <strong className="ops-kpi__val">{loading ? "—" : data?.summary.uniqueVisitors ?? 0}</strong>
        </div>
        <div className="ops-kpi">
          <span className="ops-kpi__label">Page Views</span>
          <strong className="ops-kpi__val">{loading ? "—" : data?.summary.pageViews ?? 0}</strong>
        </div>
        <div className="ops-kpi">
          <span className="ops-kpi__label">Sessions</span>
          <strong className="ops-kpi__val">{loading ? "—" : data?.summary.sessions ?? 0}</strong>
        </div>
      </section>

      <section className="ops-panel" style={{ marginBottom: "1rem" }}>
        <h3 className="ops-panel__title">{range === "live" || range === "24h" ? "Hourly Traffic" : "Daily Traffic"}</h3>
        {(data?.timeline ?? []).length === 0 ? (
          <p className="ops-empty">No traffic recorded in this period yet.</p>
        ) : (
          <div className="ops-spark-bars">
            {(data?.timeline ?? []).map((pt) => (
              <div key={pt.label} className="ops-spark-bar" title={`${pt.label}: ${pt.count}`}>
                <div className="ops-spark-bar__fill" style={{ height: `${Math.max(8, Math.round((pt.count / maxTimeline) * 100))}%` }} />
                <span>{pt.label}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <div className="ops-breakdown-grid">
        <BreakdownList title="Top Pages" items={data?.topPages ?? []} />
        <BreakdownList title="Traffic Sources" items={data?.sources ?? []} />
        <BreakdownList title="Referrers" items={data?.referrers ?? []} />
        <BreakdownList title="Devices" items={data?.devices ?? []} />
        <BreakdownList title="Browsers" items={data?.browsers ?? []} />
        <BreakdownList title="Countries" items={data?.countries ?? []} />
      </div>
    </div>
  );
}
