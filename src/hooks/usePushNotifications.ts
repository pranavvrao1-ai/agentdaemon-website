"use client";

import { useState, useEffect, useCallback } from "react";
import { createClient } from "@/lib/supabase/client";
import type { NotificationPreferences } from "@/lib/supabase/types";

export type RegisteredDevice = {
  id: string;
  endpoint: string;
  endpoint_fingerprint?: string;
  device_name: string | null;
  user_agent: string | null;
  created_at: string;
  updated_at: string;
  last_used_at: string | null;
};

export type PushDiagnostics = {
  swRegistered: boolean;
  swScope: string | null;
  swActive: boolean;
  swControllerActive: boolean;
  swVersion: string | null;
  localFingerprint: string | null;
  subscriptionMatched: boolean;
};

async function computeFingerprint(endpoint: string): Promise<string | null> {
  try {
    if (!crypto?.subtle) return null;
    const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(endpoint));
    return Array.from(new Uint8Array(buf))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("")
      .slice(0, 12);
  } catch {
    return null;
  }
}

async function querySwVersion(worker: ServiceWorker | null): Promise<string | null> {
  if (!worker) return null;
  return new Promise((resolve) => {
    const channel = new MessageChannel();
    const timer = setTimeout(() => resolve(null), 1000);
    channel.port1.onmessage = (e) => {
      clearTimeout(timer);
      resolve(typeof e.data?.version === "string" ? e.data.version : null);
    };
    try {
      worker.postMessage({ type: "GET_VERSION" }, [channel.port2]);
    } catch {
      clearTimeout(timer);
      resolve(null);
    }
  });
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  const buffer = new ArrayBuffer(raw.length);
  const output = new Uint8Array(buffer);
  for (let i = 0; i < raw.length; i += 1) {
    output[i] = raw.charCodeAt(i);
  }
  return output;
}

export function usePushNotifications() {
  const [supported, setSupported] = useState(false);
  const [permission, setPermission] = useState<NotificationPermission>("default");
  const [vapidConfigured, setVapidConfigured] = useState(false);
  const [vapidPublicKey, setVapidPublicKey] = useState<string | null>(null);
  const [subscribedEndpoint, setSubscribedEndpoint] = useState<string | null>(null);
  const [devices, setDevices] = useState<RegisteredDevice[]>([]);
  const [diagnostics, setDiagnostics] = useState<PushDiagnostics>({
    swRegistered: false,
    swScope: null,
    swActive: false,
    swControllerActive: false,
    swVersion: null,
    localFingerprint: null,
    subscriptionMatched: false,
  });
  const [preferences, setPreferences] = useState<NotificationPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const getAuthHeaders = useCallback(async (): Promise<Record<string, string>> => {
    const supabase = createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();
    return session?.access_token
      ? { Authorization: `Bearer ${session.access_token}` }
      : {};
  }, []);

  const refresh = useCallback(async () => {
    const isSupported =
      typeof window !== "undefined" &&
      "serviceWorker" in navigator &&
      "PushManager" in window &&
      "Notification" in window;
    setSupported(isSupported);
    if (typeof window !== "undefined" && "Notification" in window) {
      setPermission(Notification.permission);
    }

    try {
      const headers = await getAuthHeaders();
      if (!headers.Authorization) {
        setLoading(false);
        return;
      }

      const [vapidRes, devRes, prefRes] = await Promise.all([
        fetch("/api/admin/push/vapid", { headers }),
        fetch("/api/admin/push/subscribe", { headers }),
        fetch("/api/admin/push/preferences", { headers }),
      ]);

      if (vapidRes.ok) {
        const v = await vapidRes.json();
        setVapidConfigured(Boolean(v.configured));
        setVapidPublicKey(v.publicKey ?? null);
      }
      let loadedDevices: RegisteredDevice[] = [];
      if (devRes.ok) {
        const d = await devRes.json();
        loadedDevices = d.devices ?? [];
        setDevices(loadedDevices);
      }
      if (prefRes.ok) {
        const p = await prefRes.json();
        setPreferences(p.preferences ?? null);
      }

      if (isSupported) {
        const reg = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
          updateViaCache: "none",
        });
        await reg.update().catch(() => {});
        const existing = await reg.pushManager.getSubscription();
        const endpoint = existing?.endpoint ?? null;
        setSubscribedEndpoint(endpoint);
        const fp = endpoint ? await computeFingerprint(endpoint) : null;
        const activeWorker = reg.active ?? navigator.serviceWorker.controller ?? null;
        const swVersion = await querySwVersion(activeWorker);
        const matched = Boolean(
          fp &&
            loadedDevices.some(
              (dev) => dev.endpoint_fingerprint === fp || dev.endpoint === endpoint,
            ),
        );
        setDiagnostics({
          swRegistered: true,
          swScope: reg.scope ?? null,
          swActive: Boolean(reg.active),
          swControllerActive: Boolean(navigator.serviceWorker.controller),
          swVersion,
          localFingerprint: fp,
          subscriptionMatched: matched,
        });
      }
    } catch (err) {
      console.error("[push] init error:", err);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const subscribeThisDevice = useCallback(
    async (deviceName?: string) => {
      if (!supported) {
        setError("Web Push is not supported in this browser.");
        return false;
      }
      if (!vapidPublicKey) {
        setError("VAPID_PUBLIC_KEY is not configured on the server.");
        return false;
      }

      setBusy(true);
      setError(null);
      try {
        const perm = await Notification.requestPermission();
        setPermission(perm);
        if (perm !== "granted") {
          setError("Notification permission was not granted.");
          return false;
        }

        const reg = await navigator.serviceWorker.register("/sw.js", {
          scope: "/",
        });
        await navigator.serviceWorker.ready;

        let sub = await reg.pushManager.getSubscription();
        if (!sub) {
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
          });
        }

        const headers = await getAuthHeaders();
        const res = await fetch("/api/admin/push/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...headers },
          body: JSON.stringify({
            subscription: sub.toJSON(),
            deviceName,
          }),
        });

        if (!res.ok) {
          const data = await res.json().catch(() => ({}));
          throw new Error(data.error || "Failed to register device");
        }

        setSubscribedEndpoint(sub.endpoint);
        await refresh();
        return true;
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to enable push");
        return false;
      } finally {
        setBusy(false);
      }
    },
    [supported, vapidPublicKey, getAuthHeaders, refresh],
  );

  const removeDevice = useCallback(
    async (deviceId: string, endpoint?: string) => {
      setBusy(true);
      setError(null);
      try {
        if (endpoint && endpoint === subscribedEndpoint && "serviceWorker" in navigator) {
          const reg = await navigator.serviceWorker.getRegistration("/");
          const sub = await reg?.pushManager.getSubscription();
          await sub?.unsubscribe().catch(() => {});
          setSubscribedEndpoint(null);
        }

        const headers = await getAuthHeaders();
        const res = await fetch(`/api/admin/push/subscribe?id=${encodeURIComponent(deviceId)}`, {
          method: "DELETE",
          headers,
        });
        if (!res.ok) throw new Error("Failed to remove device");
        await refresh();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to remove device");
      } finally {
        setBusy(false);
      }
    },
    [subscribedEndpoint, getAuthHeaders, refresh],
  );

  const updatePreferences = useCallback(
    async (patch: Partial<NotificationPreferences>) => {
      setBusy(true);
      setError(null);
      try {
        const headers = await getAuthHeaders();
        const res = await fetch("/api/admin/push/preferences", {
          method: "PATCH",
          headers: { "Content-Type": "application/json", ...headers },
          body: JSON.stringify(patch),
        });
        if (!res.ok) throw new Error("Failed to update preferences");
        const data = await res.json();
        setPreferences(data.preferences ?? null);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to save preferences");
      } finally {
        setBusy(false);
      }
    },
    [getAuthHeaders],
  );

  const sendTestPush = useCallback(
    async (options?: { minimal?: boolean }) => {
      setBusy(true);
      setError(null);
      try {
        const headers = await getAuthHeaders();
        const res = await fetch("/api/admin/push/test", {
          method: "POST",
          headers: { "Content-Type": "application/json", ...headers },
          body: JSON.stringify({ minimal: Boolean(options?.minimal) }),
        });
        if (!res.ok) throw new Error("Failed to send test push");
        return await res.json();
      } catch (err) {
        setError(err instanceof Error ? err.message : "Test push failed");
        return null;
      } finally {
        setBusy(false);
      }
    },
    [getAuthHeaders],
  );

  const fetchReceipts = useCallback(
    async (deliveryId: string) => {
      const headers = await getAuthHeaders();
      const res = await fetch(
        `/api/admin/push/receipt?deliveryId=${encodeURIComponent(deliveryId)}`,
        { headers, cache: "no-store" },
      );
      if (!res.ok) return [];
      const data = await res.json();
      return (data.receipts ?? []) as Array<{
        id: string;
        stage: string;
        result: string;
        metadata: Record<string, unknown>;
        created_at: string;
      }>;
    },
    [getAuthHeaders],
  );

  return {
    supported,
    permission,
    vapidConfigured,
    subscribedEndpoint,
    devices,
    diagnostics,
    preferences,
    loading,
    busy,
    error,
    subscribeThisDevice,
    removeDevice,
    updatePreferences,
    sendTestPush,
    fetchReceipts,
    refresh,
  };
}
