"use client";

import { useCallback, useEffect, useState } from "react";
import { RefreshCw, ShieldCheck, ShieldAlert } from "lucide-react";
import { useAdminFetch } from "@/hooks/useAdminFetch";
import { useGlobalProduct } from "@/components/admin/ProductContext";
import type { ProductSource } from "@/lib/products";

type WebsiteRow = {
  product: ProductSource;
  name: string;
  domain: string;
  url: string;
  probe: { available: boolean; status: number; latencyMs: number; ssl: boolean; checkedAt: string };
  activeSessions: number;
  openConversations: number;
  remoteConnected: boolean;
  config: {
    maintenance_mode: boolean;
    banner_enabled: boolean;
    banner_text: string;
    widget_enabled: boolean;
  };
};

export default function AdminWebsitesPage() {
  const adminFetch = useAdminFetch();
  const { product } = useGlobalProduct();
  const [websites, setWebsites] = useState<WebsiteRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await adminFetch<{ websites: WebsiteRow[] }>("/api/admin/websites");
      setWebsites(res.websites ?? []);
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Failed to load websites");
    } finally {
      setLoading(false);
    }
  }, [adminFetch]);

  useEffect(() => {
    load();
  }, [load]);

  async function updateConfig(
    targetProduct: ProductSource,
    patch: Partial<WebsiteRow["config"]>,
    confirmLabel?: string,
  ) {
    if (confirmLabel && !window.confirm(confirmLabel)) return;
    setSaving(targetProduct);
    setMessage(null);
    try {
      await adminFetch("/api/admin/websites", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ product: targetProduct, ...patch }),
      });
      setMessage(`Updated ${targetProduct} configuration.`);
      await load();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSaving(null);
    }
  }

  const visible = product === "all" ? websites : websites.filter((w) => w.product === product);

  return (
    <div className="ops-page">
      <header className="ops-header">
        <div>
          <h1 className="ops-title">Website Control Centre</h1>
          <p className="ops-subtitle">Availability probes and the controls each product supports</p>
        </div>
        <button type="button" className="admin-btn admin-btn--secondary admin-btn--sm" onClick={load} disabled={loading}>
          <RefreshCw size={14} /> Refresh
        </button>
      </header>

      {message && <div className="ops-alert ops-alert--info">{message}</div>}

      <div className="ops-website-list">
        {visible.map((site) => (
          <article key={site.product} className="ops-panel">
            <div className="ops-product-card__head">
              <div>
                <h2 style={{ fontSize: "1.05rem", fontWeight: 600 }}>{site.name}</h2>
                <span className="ops-mono">{site.domain}</span>
              </div>
              <span className={`ops-status ${site.probe.available ? "ops-status--ok" : "ops-status--down"}`}>
                {site.probe.available ? `HTTP ${site.probe.status} · ${site.probe.latencyMs}ms` : "Unavailable"}
              </span>
            </div>

            <div className="ops-site-meta">
              <span>{site.probe.ssl ? <ShieldCheck size={13} /> : <ShieldAlert size={13} />} SSL {site.probe.ssl ? "Active" : "Missing"}</span>
              <span>Active sessions: {site.activeSessions}</span>
              <span>Open chats: {site.openConversations}</span>
            </div>

            {site.product === "gatehub" && (
              <div className="ops-alert ops-alert--info" style={{ marginTop: "0.75rem" }}>
                GitHub Pages app: health and support status are visible here. Hosting and app settings remain managed in the GateHub repository.
              </div>
            )}

            {!site.remoteConnected && site.product !== "gatehub" && (
              <div className="ops-alert ops-alert--warn" style={{ marginTop: "0.75rem" }}>
                Remote site control API: <strong>Integration not connected</strong> (health probe &amp; support inbox are active).
              </div>
            )}

            {site.remoteConnected && (
              <div className="ops-controls">
                <label className="ops-toggle">
                  <input
                    type="checkbox"
                    checked={site.config.maintenance_mode}
                    disabled={saving === site.product}
                    onChange={(e) =>
                      updateConfig(
                        site.product,
                        { maintenance_mode: e.target.checked },
                        `Toggle maintenance mode for ${site.domain}?`,
                      )
                    }
                  />
                  <span>Maintenance Mode</span>
                </label>

                <label className="ops-toggle">
                  <input
                    type="checkbox"
                    checked={site.config.banner_enabled}
                    disabled={saving === site.product}
                    onChange={(e) => updateConfig(site.product, { banner_enabled: e.target.checked })}
                  />
                  <span>Announcement Banner</span>
                </label>

                <label className="ops-toggle">
                  <input
                    type="checkbox"
                    checked={site.config.widget_enabled}
                    disabled={saving === site.product}
                    onChange={(e) => updateConfig(site.product, { widget_enabled: e.target.checked })}
                  />
                  <span>Support Widget Enabled</span>
                </label>

                <div className="ops-banner-edit">
                  <input
                    type="text"
                    className="settings-field__input"
                    defaultValue={site.config.banner_text}
                    placeholder="Announcement banner text..."
                    onBlur={(e) => {
                      if (e.target.value !== site.config.banner_text) {
                        updateConfig(site.product, { banner_text: e.target.value });
                      }
                    }}
                  />
                </div>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  );
}
