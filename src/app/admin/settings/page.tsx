"use client";

import { useState, useEffect, useCallback, type FormEvent } from "react";
import { Bell, Plus, Save, Smartphone, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { NotificationBell } from "@/components/admin/NotificationBell";
import { usePushNotifications } from "@/hooks/usePushNotifications";
import type {
  ChatSettings,
  FaqEntry,
  KnowledgeSource,
  Profile,
} from "@/lib/supabase/types";

type SettingsTab = "general" | "ai" | "knowledge" | "faq" | "notifications" | "team";

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("general");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [welcomeMessage, setWelcomeMessage] = useState(
    "Hi! I'm the AgentDaemon assistant. How can I help you with Agent Daemon or Arbiter today?",
  );
  const [suggestedQuestionsText, setSuggestedQuestionsText] = useState(
    "How does Agent Daemon guard pushes?\nWhat is Arbiter?\nHow do I contact support?",
  );
  const [aiEnabled, setAiEnabled] = useState(true);
  const [aiProvider, setAiProvider] = useState("openai");
  const [aiModel, setAiModel] = useState("gpt-4o-mini");

  const [knowledgeSources, setKnowledgeSources] = useState<KnowledgeSource[]>([]);
  const [newKbTitle, setNewKbTitle] = useState("");
  const [newKbContent, setNewKbContent] = useState("");

  const [faqEntries, setFaqEntries] = useState<FaqEntry[]>([]);
  const [newFaqQ, setNewFaqQ] = useState("");
  const [newFaqA, setNewFaqA] = useState("");
  const [newFaqCat, setNewFaqCat] = useState("General");

  const [team, setTeam] = useState<Profile[]>([]);
  const [lastDelivery, setLastDelivery] = useState<{
    deliveryId: string;
    sent: number;
    failed: number;
    reason?: string;
    deliveries?: Array<{ deviceName: string; host: string; ok: boolean; statusCode: number; reason?: string }>;
  } | null>(null);
  const [receipts, setReceipts] = useState<
    Array<{ id: string; stage: string; result: string; metadata: Record<string, unknown>; created_at: string }>
  >([]);
  const push = usePushNotifications();

  useEffect(() => {
    if (!lastDelivery?.deliveryId) return;
    let active = true;
    const poll = async () => {
      const rows = await push.fetchReceipts(lastDelivery.deliveryId);
      if (active) setReceipts(rows);
    };
    poll();
    const timer = setInterval(poll, 1500);
    const stop = setTimeout(() => clearInterval(timer), 15000);
    return () => {
      active = false;
      clearInterval(timer);
      clearTimeout(stop);
    };
  }, [lastDelivery?.deliveryId, push]);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      return {};
    }
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session?.access_token) return {};
    return { Authorization: `Bearer ${session.access_token}` };
  }, []);

  const loadAll = useCallback(async () => {
    if (
      !process.env.NEXT_PUBLIC_SUPABASE_URL ||
      !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
    ) {
      setLoading(false);
      return;
    }

    try {
      const supabase = createClient();
      const [settingsRes, kbRes, faqRes, teamRes] = await Promise.all([
        supabase.from("chat_settings").select("*").limit(1).maybeSingle(),
        supabase
          .from("knowledge_sources")
          .select("*")
          .order("created_at", { ascending: false }),
        supabase
          .from("faq_entries")
          .select("*")
          .order("sort_order", { ascending: true }),
        supabase.from("profiles").select("*").in("role", ["admin", "agent"]),
      ]);

      if (settingsRes.data) {
        const s = settingsRes.data as ChatSettings;
        setWelcomeMessage(s.welcome_message);
        setSuggestedQuestionsText((s.suggested_questions ?? []).join("\n"));
        setAiEnabled(s.ai_enabled);
        setAiProvider(s.ai_provider);
        setAiModel(s.ai_model ?? "");
      }

      if (kbRes.data) setKnowledgeSources(kbRes.data as KnowledgeSource[]);
      if (faqRes.data) setFaqEntries(faqRes.data as FaqEntry[]);
      if (teamRes.data) setTeam(teamRes.data as Profile[]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    try {
      const headers = await getAuthHeaders();
      const suggested_questions = suggestedQuestionsText
        .split("\n")
        .map((q) => q.trim())
        .filter(Boolean);

      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          welcome_message: welcomeMessage,
          suggested_questions,
          ai_enabled: aiEnabled,
          ai_provider: aiProvider,
          ai_model: aiModel || null,
        }),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        setStatusMessage(err.error || "Failed to save settings.");
      } else {
        setStatusMessage("Settings saved.");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleAddKnowledge(e: FormEvent) {
    e.preventDefault();
    if (!newKbTitle.trim() || !newKbContent.trim()) return;
    setSaving(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/knowledge", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          title: newKbTitle.trim(),
          content: newKbContent.trim(),
          source_type: "manual",
          is_active: true,
        }),
      });
      if (res.ok) {
        setNewKbTitle("");
        setNewKbContent("");
        await loadAll();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteKnowledge(id: string) {
    const headers = await getAuthHeaders();
    await fetch(`/api/admin/knowledge?id=${id}`, {
      method: "DELETE",
      headers,
    });
    await loadAll();
  }

  async function handleAddFaq(e: FormEvent) {
    e.preventDefault();
    if (!newFaqQ.trim() || !newFaqA.trim()) return;
    setSaving(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/faq", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...headers },
        body: JSON.stringify({
          question: newFaqQ.trim(),
          answer: newFaqA.trim(),
          category: newFaqCat.trim() || "General",
          is_published: true,
          sort_order: faqEntries.length + 1,
        }),
      });
      if (res.ok) {
        setNewFaqQ("");
        setNewFaqA("");
        await loadAll();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteFaq(id: string) {
    const headers = await getAuthHeaders();
    await fetch(`/api/admin/faq?id=${id}`, {
      method: "DELETE",
      headers,
    });
    await loadAll();
  }

  const tabs: Array<{ key: SettingsTab; label: string }> = [
    { key: "general", label: "General" },
    { key: "ai", label: "AI" },
    { key: "knowledge", label: "Knowledge Base" },
    { key: "faq", label: "FAQ" },
    { key: "notifications", label: "Notifications & Devices" },
    { key: "team", label: "Team" },
  ];

  return (
    <div>
      <header className="admin-header">
        <div className="admin-header__left">
          <h1 className="admin-header__title">Settings</h1>
          <p className="admin-header__subtitle">
            Configure chatbot behavior, AI provider, knowledge base, and team
          </p>
        </div>
        <div className="admin-header__actions">
          <NotificationBell />
        </div>
      </header>

      <div className="settings-tabs" role="tablist">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.key}
            className={`settings-tab ${activeTab === tab.key ? "settings-tab--active" : ""}`}
            onClick={() => {
              setActiveTab(tab.key);
              setStatusMessage(null);
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="settings-panel">
          <div className="admin-spinner" aria-label="Loading settings" />
        </div>
      ) : (
        <>
          {activeTab === "general" && (
            <form className="settings-panel" onSubmit={handleSaveSettings}>
              <div className="settings-field">
                <label htmlFor="welcome-msg" className="settings-field__label">
                  Welcome Message
                </label>
                <textarea
                  id="welcome-msg"
                  className="settings-field__textarea"
                  value={welcomeMessage}
                  onChange={(e) => setWelcomeMessage(e.target.value)}
                />
                <span className="settings-field__help">
                  First message shown to visitors when opening the chat widget.
                </span>
              </div>

              <div className="settings-field">
                <label htmlFor="suggested-qs" className="settings-field__label">
                  Suggested Questions (one per line)
                </label>
                <textarea
                  id="suggested-qs"
                  className="settings-field__textarea"
                  value={suggestedQuestionsText}
                  onChange={(e) => setSuggestedQuestionsText(e.target.value)}
                />
              </div>

              {statusMessage && (
                <p style={{ fontSize: "0.875rem", color: "var(--gold)", marginBottom: "1rem" }}>
                  {statusMessage}
                </p>
              )}

              <button
                type="submit"
                className="admin-btn admin-btn--primary"
                disabled={saving}
              >
                <Save size={15} aria-hidden="true" />
                <span>{saving ? "Saving..." : "Save General Settings"}</span>
              </button>
            </form>
          )}

          {activeTab === "ai" && (
            <form className="settings-panel" onSubmit={handleSaveSettings}>
              <div className="settings-field">
                <label
                  style={{ display: "flex", alignItems: "center", gap: "0.6rem", cursor: "pointer" }}
                >
                  <input
                    type="checkbox"
                    checked={aiEnabled}
                    onChange={(e) => setAiEnabled(e.target.checked)}
                  />
                  <span className="settings-field__label">
                    Enable AI Auto-Responses
                  </span>
                </label>
                <span className="settings-field__help">
                  When disabled, all new conversations wait for a human agent.
                </span>
              </div>

              <div className="settings-field">
                <label htmlFor="ai-provider" className="settings-field__label">
                  AI Provider
                </label>
                <select
                  id="ai-provider"
                  className="settings-field__select"
                  value={aiProvider}
                  onChange={(e) => setAiProvider(e.target.value)}
                >
                  <option value="openai">OpenAI</option>
                  <option value="anthropic">Anthropic</option>
                  <option value="google">Google Gemini</option>
                </select>
              </div>

              <div className="settings-field">
                <label htmlFor="ai-model" className="settings-field__label">
                  Model Name
                </label>
                <input
                  id="ai-model"
                  type="text"
                  className="settings-field__input"
                  value={aiModel}
                  onChange={(e) => setAiModel(e.target.value)}
                  placeholder="e.g. gpt-4o-mini, claude-3-5-sonnet-latest, gemini-2.0-flash"
                />
              </div>

              {statusMessage && (
                <p style={{ fontSize: "0.875rem", color: "var(--gold)", marginBottom: "1rem" }}>
                  {statusMessage}
                </p>
              )}

              <button
                type="submit"
                className="admin-btn admin-btn--primary"
                disabled={saving}
              >
                <Save size={15} aria-hidden="true" />
                <span>{saving ? "Saving..." : "Save AI Settings"}</span>
              </button>
            </form>
          )}

          {activeTab === "knowledge" && (
            <div className="settings-panel">
              <form onSubmit={handleAddKnowledge} style={{ marginBottom: "1.5rem" }}>
                <div className="settings-field">
                  <label htmlFor="kb-title" className="settings-field__label">
                    New Knowledge Source Title
                  </label>
                  <input
                    id="kb-title"
                    type="text"
                    className="settings-field__input"
                    value={newKbTitle}
                    onChange={(e) => setNewKbTitle(e.target.value)}
                    placeholder="e.g. Agent Daemon CLI Documentation"
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="kb-content" className="settings-field__label">
                    Content
                  </label>
                  <textarea
                    id="kb-content"
                    className="settings-field__textarea"
                    value={newKbContent}
                    onChange={(e) => setNewKbContent(e.target.value)}
                    placeholder="Paste documentation or product details..."
                  />
                </div>
                <button
                  type="submit"
                  className="admin-btn admin-btn--primary admin-btn--sm"
                  disabled={saving}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Add Knowledge Source</span>
                </button>
              </form>

              <div className="activity-list">
                {knowledgeSources.length === 0 ? (
                  <p style={{ color: "var(--text-3)", fontSize: "0.875rem" }}>
                    No knowledge sources added yet.
                  </p>
                ) : (
                  knowledgeSources.map((kb) => (
                    <div key={kb.id} className="activity-item">
                      <div style={{ minWidth: 0 }}>
                        <div className="activity-item__title">{kb.title}</div>
                        <div className="activity-item__desc">{kb.content}</div>
                      </div>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        onClick={() => handleDeleteKnowledge(kb.id)}
                        aria-label={`Delete ${kb.title}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "faq" && (
            <div className="settings-panel">
              <form onSubmit={handleAddFaq} style={{ marginBottom: "1.5rem" }}>
                <div className="settings-field">
                  <label htmlFor="faq-q" className="settings-field__label">
                    Question
                  </label>
                  <input
                    id="faq-q"
                    type="text"
                    className="settings-field__input"
                    value={newFaqQ}
                    onChange={(e) => setNewFaqQ(e.target.value)}
                    placeholder="What is Agent Daemon?"
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="faq-a" className="settings-field__label">
                    Answer
                  </label>
                  <textarea
                    id="faq-a"
                    className="settings-field__textarea"
                    value={newFaqA}
                    onChange={(e) => setNewFaqA(e.target.value)}
                    placeholder="Provide a clear, concise answer..."
                  />
                </div>
                <div className="settings-field">
                  <label htmlFor="faq-cat" className="settings-field__label">
                    Category
                  </label>
                  <input
                    id="faq-cat"
                    type="text"
                    className="settings-field__input"
                    value={newFaqCat}
                    onChange={(e) => setNewFaqCat(e.target.value)}
                  />
                </div>
                <button
                  type="submit"
                  className="admin-btn admin-btn--primary admin-btn--sm"
                  disabled={saving}
                >
                  <Plus size={14} aria-hidden="true" />
                  <span>Add FAQ Entry</span>
                </button>
              </form>

              <div className="activity-list">
                {faqEntries.length === 0 ? (
                  <p style={{ color: "var(--text-3)", fontSize: "0.875rem" }}>
                    No FAQ entries yet.
                  </p>
                ) : (
                  faqEntries.map((faq) => (
                    <div key={faq.id} className="activity-item">
                      <div style={{ minWidth: 0 }}>
                        <div className="activity-item__title">{faq.question}</div>
                        <div className="activity-item__desc">{faq.answer}</div>
                      </div>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        onClick={() => handleDeleteFaq(faq.id)}
                        aria-label={`Delete ${faq.question}`}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="settings-panel">
              <h2 style={{ fontSize: "1rem", fontWeight: 600, marginBottom: "0.75rem" }}>
                Mobile &amp; Browser Push Notifications
              </h2>

              {!push.vapidConfigured && (
                <p style={{ fontSize: "0.875rem", color: "#fbbf24", marginBottom: "1rem" }}>
                  VAPID keys are not configured on the server yet. Set VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, and VAPID_SUBJECT in environment variables to enable background Web Push.
                </p>
              )}

              {push.error && (
                <p style={{ fontSize: "0.875rem", color: "#f87171", marginBottom: "1rem" }}>
                  {push.error}
                </p>
              )}

              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem", marginBottom: "1.25rem" }}>
                <button
                  type="button"
                  className="admin-btn admin-btn--primary"
                  disabled={push.busy || !push.supported || !push.vapidConfigured}
                  onClick={() => push.subscribeThisDevice()}
                >
                  <Bell size={15} />
                  {push.subscribedEndpoint ? "This Device Registered" : "Enable Push on This Device"}
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary"
                  disabled={push.busy || push.devices.length === 0 || !push.vapidConfigured}
                  onClick={async () => {
                    setReceipts([]);
                    const res = await push.sendTestPush({ minimal: true });
                    if (res) {
                      setLastDelivery(res);
                      setStatusMessage(
                        `Minimal test push (${res.deliveryId?.slice(0, 8)}): ${res.sent} accepted by push service, ${res.failed} rejected.`,
                      );
                    }
                  }}
                >
                  Send Minimal Test Push
                </button>
                <button
                  type="button"
                  className="admin-btn admin-btn--secondary"
                  disabled={push.busy || push.devices.length === 0 || !push.vapidConfigured}
                  onClick={async () => {
                    setReceipts([]);
                    const res = await push.sendTestPush({ minimal: false });
                    if (res) {
                      setLastDelivery(res);
                      setStatusMessage(
                        `Full test push (${res.deliveryId?.slice(0, 8)}): ${res.sent} accepted by push service, ${res.failed} rejected.`,
                      );
                    }
                  }}
                >
                  Send Full Test Push
                </button>
              </div>

              {statusMessage && (
                <p style={{ fontSize: "0.875rem", color: "var(--gold)", marginBottom: "1rem" }}>
                  {statusMessage}
                </p>
              )}

              <div style={{ padding: "1rem", borderRadius: "10px", background: "var(--bg-elev)", border: "1px solid var(--border)", marginBottom: "1.5rem", display: "grid", gap: "0.85rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "0.5rem" }}>
                  <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, color: "var(--gold)" }}>
                    Device &amp; Delivery Diagnostics
                  </h3>
                  <button
                    type="button"
                    className="admin-btn admin-btn--secondary admin-btn--sm"
                    onClick={() => push.refresh()}
                  >
                    Refresh
                  </button>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "0.55rem", fontSize: "0.78rem" }}>
                  <div><strong>Permission:</strong> {push.permission}</div>
                  <div><strong>SW Active:</strong> {push.diagnostics.swActive ? "Yes" : "No"}</div>
                  <div><strong>SW Version:</strong> {push.diagnostics.swVersion || "Unknown"}</div>
                  <div><strong>SW Scope:</strong> {push.diagnostics.swScope || "—"}</div>
                  <div><strong>Controller:</strong> {push.diagnostics.swControllerActive ? "Active" : "None"}</div>
                  <div><strong>Local FP:</strong> {push.diagnostics.localFingerprint || "None"}</div>
                  <div>
                    <strong>Server Match:</strong>{" "}
                    <span style={{ color: push.diagnostics.subscriptionMatched ? "#4ade80" : "#fbbf24" }}>
                      {push.diagnostics.subscriptionMatched ? "SUBSCRIPTION_MATCHED" : "MISMATCH / NOT SAVED"}
                    </span>
                  </div>
                </div>

                {lastDelivery && (
                  <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", fontSize: "0.78rem", display: "grid", gap: "0.4rem" }}>
                    <div><strong>Delivery ID:</strong> <code>{lastDelivery.deliveryId}</code></div>
                    {(lastDelivery.deliveries ?? []).map((d, idx) => (
                      <div key={idx}>
                        <strong>{d.deviceName}</strong> ({d.host}) →{" "}
                        <span style={{ color: d.ok ? "#4ade80" : "#f87171" }}>
                          {d.ok ? `FCM_ACCEPTED (HTTP ${d.statusCode})` : `FCM_REJECTED (HTTP ${d.statusCode} ${d.reason || ""})`}
                        </span>
                      </div>
                    ))}
                    <div style={{ marginTop: "0.25rem" }}>
                      <strong>Browser Lifecycle Receipts:</strong>{" "}
                      {receipts.length === 0 ? (
                        <span style={{ color: "var(--text-3)" }}>Waiting for service worker receipt...</span>
                      ) : (
                        <div style={{ display: "flex", flexWrap: "wrap", gap: "0.35rem", marginTop: "0.35rem" }}>
                          {receipts.map((r) => (
                            <span
                              key={r.id}
                              style={{
                                padding: "0.18rem 0.5rem",
                                borderRadius: "999px",
                                fontSize: "0.7rem",
                                background: r.result === "failure" ? "rgb(217 37 47 / 0.18)" : "rgb(34 197 94 / 0.15)",
                                color: r.result === "failure" ? "#fecaca" : "#86efac",
                              }}
                            >
                              {r.stage}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                    <p style={{ fontSize: "0.72rem", color: "var(--text-3)", marginTop: "0.25rem" }}>
                      Note: SHOW_NOTIFICATION_RESOLVED confirms the browser service worker completed showNotification(). Confirm physical notification visibility in your Android notification shade.
                    </p>
                  </div>
                )}

                <div style={{ borderTop: "1px solid var(--border)", paddingTop: "0.75rem", fontSize: "0.76rem", color: "var(--text-2)" }}>
                  <strong style={{ color: "var(--text)" }}>Android Checklist if FCM_ACCEPTED but nothing appears:</strong>
                  <ul style={{ marginTop: "0.35rem", paddingLeft: "1.1rem", display: "grid", gap: "0.2rem" }}>
                    <li>Android Settings → Apps → Chrome (and Command Centre) → Notifications enabled &amp; not set to Silent.</li>
                    <li>Chrome → Site settings → <code>agentdaemon.xyz</code> → Notifications Allowed.</li>
                    <li>Disable Do Not Disturb and set Chrome Battery usage to Unrestricted.</li>
                  </ul>
                </div>
              </div>

              {push.preferences && (
                <div style={{ marginBottom: "1.75rem" }}>
                  <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.75rem" }}>
                    Your Notification Preferences
                  </h3>
                  <div style={{ display: "grid", gap: "0.65rem" }}>
                    {(
                      [
                        ["enabled", "Enable all push notifications"],
                        ["agentdaemon_enabled", "AgentDaemon website notifications"],
                        ["arbiter_enabled", "Arbiter notifications"],
                        ["incident_agent_enabled", "Incident Agent notifications"],
                        ["gatehub_enabled", "GATE HUB notifications"],
                        ["human_request_enabled", "Human support requests"],
                        ["new_message_enabled", "New customer messages & replies"],
                        ["website_unavailable_enabled", "Website unavailable alerts"],
                        ["infra_error_enabled", "Critical infrastructure errors"],
                        ["unusual_traffic_enabled", "Unusual traffic spikes"],
                        ["deployment_failed_enabled", "Failed deployment alerts"],
                        ["api_degraded_enabled", "API degradation alerts"],
                      ] as const
                    ).map(([key, label]) => (
                      <label key={key} style={{ display: "flex", alignItems: "center", gap: "0.6rem", fontSize: "0.875rem", cursor: "pointer" }}>
                        <input
                          type="checkbox"
                          checked={Boolean(push.preferences?.[key])}
                          disabled={push.busy}
                          onChange={(e) => push.updatePreferences({ [key]: e.target.checked })}
                        />
                        {label}
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.75rem" }}>
                Your Registered Devices ({push.devices.length})
              </h3>
              {push.devices.length === 0 ? (
                <p style={{ fontSize: "0.875rem", color: "var(--text-3)" }}>
                  No devices registered yet. Open Command Centre on your phone or browser and tap &ldquo;Enable Push on This Device&rdquo;.
                </p>
              ) : (
                <div className="activity-list">
                  {push.devices.map((dev) => (
                    <div key={dev.id} className="activity-item">
                      <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                        <Smartphone size={16} aria-hidden="true" />
                        <div>
                          <div className="activity-item__title">
                            {dev.device_name || "Registered Device"}
                            {dev.endpoint === push.subscribedEndpoint ? " (This device)" : ""}
                          </div>
                          <div className="activity-item__desc">
                            Added {new Date(dev.created_at).toLocaleDateString()}
                            {dev.last_used_at ? ` • Last used ${new Date(dev.last_used_at).toLocaleString()}` : ""}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        className="admin-btn admin-btn--secondary admin-btn--sm"
                        disabled={push.busy}
                        onClick={() => push.removeDevice(dev.id, dev.endpoint)}
                        aria-label="Remove device"
                      >
                        <Trash2 size={14} />
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="install-guide" style={{ marginTop: "1.75rem", padding: "1rem", borderRadius: "10px", background: "var(--bg-elev)", border: "1px solid var(--border)" }}>
                <h3 style={{ fontSize: "0.9375rem", fontWeight: 600, marginBottom: "0.65rem", color: "var(--gold)" }}>
                  Install Mobile App (Android &amp; iPhone)
                </h3>
                <div style={{ display: "grid", gap: "0.75rem", fontSize: "0.8125rem", color: "var(--text-2)", lineHeight: 1.5 }}>
                  <div>
                    <strong style={{ color: "var(--text)" }}>Android (Chrome / Edge):</strong> Open <code>https://agentdaemon.xyz/admin</code>, tap the browser menu (⋮), and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.
                  </div>
                  <div>
                    <strong style={{ color: "var(--text)" }}>iPhone (Safari, iOS 16.4+):</strong> Open <code>https://agentdaemon.xyz/admin</code> in Safari, tap <strong>Share</strong>, and select <strong>Add to Home Screen</strong>. Launch the installed app from your Home Screen, then tap <strong>Enable Push on This Device</strong> above.
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "team" && (
            <div className="settings-panel">
              <h2
                className="activity-section__title"
                style={{ marginBottom: "1rem" }}
              >
                Support Team
              </h2>
              {team.length === 0 ? (
                <div className="activity-list">
                  <div className="activity-item">
                    <div>
                      <div className="activity-item__title">Abhay Samuel H</div>
                      <div className="activity-item__desc">CTO • Admin</div>
                    </div>
                  </div>
                  <div className="activity-item">
                    <div>
                      <div className="activity-item__title">Pranav V Rao</div>
                      <div className="activity-item__desc">
                        Systems Architect • Admin
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="activity-list">
                  {team.map((member) => (
                    <div key={member.id} className="activity-item">
                      <div>
                        <div className="activity-item__title">
                          {member.display_name || member.name}
                        </div>
                        <div className="activity-item__desc">
                          {member.email}
                        </div>
                      </div>
                      <span className="admin-badge admin-badge--assigned">
                        {member.role}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
