"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { useAdminFetch } from "@/hooks/useAdminFetch";
import { useGlobalProduct } from "@/components/admin/ProductContext";

type AuditLog = {
  id: string;
  product_source: string;
  actor_name: string | null;
  action: string;
  target_type: string | null;
  target_id: string | null;
  result: string;
  created_at: string;
};

export default function AdminAuditPage() {
  const adminFetch = useAdminFetch();
  const { product } = useGlobalProduct();
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = product === "all" ? "" : `?product=${product}`;
      const res = await adminFetch<{ logs: AuditLog[] }>(`/api/admin/audit${q}`);
      setLogs(res.logs ?? []);
    } finally {
      setLoading(false);
    }
  }, [adminFetch, product]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="ops-page">
      <header className="ops-header">
        <div>
          <h1 className="ops-title">Activity &amp; Audit Log</h1>
          <p className="ops-subtitle">Authenticated founder operations &amp; ecosystem events</p>
        </div>
        <button type="button" className="admin-btn admin-btn--secondary admin-btn--sm" onClick={load} disabled={loading}>
          <RefreshCw size={14} /> Refresh
        </button>
      </header>

      <div className="ops-panel">
        {logs.length === 0 ? (
          <p className="ops-empty">No audit events recorded yet.</p>
        ) : (
          <ul className="ops-audit-list">
            {logs.map((log) => (
              <li key={log.id}>
                <div>
                  <strong>{log.action}</strong>
                  <div className="ops-mono">
                    {log.product_source} · {log.actor_name || "System"} · {log.result}
                  </div>
                </div>
                <span className="ops-mono">{new Date(log.created_at).toLocaleString()}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
