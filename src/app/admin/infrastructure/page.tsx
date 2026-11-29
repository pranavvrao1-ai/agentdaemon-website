"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useAdminFetch } from "@/hooks/useAdminFetch";

type HealthService = {
  name: string;
  url: string;
  status: "healthy" | "degraded" | "unavailable" | "unknown";
  httpStatus: number;
  latencyMs: number;
};

type IncidentRow = {
  id: string;
  product_source: string;
  action: string;
  result: string;
  created_at: string;
};

export default function AdminInfrastructurePage() {
  const adminFetch = useAdminFetch();
  const [services, setServices] = useState<HealthService[]>([]);
  const [incidents, setIncidents] = useState<IncidentRow[]>([]);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{
        checkedAt: string;
        services: HealthService[];
        recentIncidents: IncidentRow[];
      }>("/api/admin/health");
      setServices(res.services ?? []);
      setIncidents(res.recentIncidents ?? []);
      setCheckedAt(res.checkedAt);
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="ops-page">
      <header className="ops-header">
        <div>
          <h1 className="ops-title">Infrastructure Health</h1>
          <p className="ops-subtitle">
            {checkedAt ? `Last checked ${new Date(checkedAt).toLocaleTimeString()}` : "Live service probes"}
          </p>
        </div>
        <button type="button" className="admin-btn admin-btn--secondary admin-btn--sm" onClick={load} disabled={loading}>
          <RefreshCw size={14} /> Check Now
        </button>
      </header>

      <div className="ops-health-list">
        {services.map((svc) => (
          <div key={svc.name} className="ops-panel ops-health-row">
            <div>
              <div style={{ fontWeight: 600, fontSize: "0.9375rem" }}>{svc.name}</div>
              <div className="ops-mono">{svc.url}</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <span className={`ops-status ops-status--${svc.status === "healthy" ? "ok" : svc.status === "degraded" ? "warn" : "down"}`}>
                {svc.status}
              </span>
              <div className="ops-mono" style={{ marginTop: "0.2rem" }}>
                {svc.httpStatus ? `HTTP ${svc.httpStatus}` : "—"}
                {svc.latencyMs > 0 ? ` · ${svc.latencyMs}ms` : ""}
              </div>
            </div>
          </div>
        ))}
      </div>

      <section className="ops-panel" style={{ marginTop: "1.25rem" }}>
        <h2 className="ops-panel__title">Recent Warnings &amp; Failures</h2>
        {incidents.length === 0 ? (
          <p className="ops-empty">No recent infrastructure failures recorded.</p>
        ) : (
          <ul className="ops-audit-list">
            {incidents.map((inc) => (
              <li key={inc.id}>
                <span>{inc.product_source} · {inc.action}</span>
                <span className="ops-mono">{new Date(inc.created_at).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
