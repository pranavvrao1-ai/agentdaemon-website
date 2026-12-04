import * as webpush from "web-push";
import { createServerClient } from "@/lib/supabase/server";
import { PRODUCT_REGISTRY, type ProductSource } from "@/lib/products";

export type PushEventType =
  | "new_conversation"
  | "human_request"
  | "new_message"
  | "assigned"
  | "website_unavailable"
  | "infra_error"
  | "unusual_traffic"
  | "deployment_failed"
  | "api_degraded";

export type PushDispatchInput = {
  conversationId: string;
  productSource: ProductSource;
  eventType: PushEventType;
  visitorName?: string | null;
  preview?: string | null;
  assignedAdminId?: string | null;
  excludeAdminId?: string | null;
  eventId?: string | null;
  deliveryId?: string | null;
  receiptToken?: string | null;
  minimal?: boolean;
};

export type PushDeliveryAttempt = {
  deviceName: string;
  host: string;
  endpointFingerprint?: string;
  ok: boolean;
  statusCode: number;
  reason?: string;
};

export type PushDispatchResult = {
  sent: number;
  failed: number;
  skipped: boolean;
  reason?: string;
  deliveries?: PushDeliveryAttempt[];
};

const recentEventIds = new Set<string>();

function rememberEventId(eventId?: string | null): boolean {
  if (!eventId) return false;
  if (recentEventIds.has(eventId)) return true;
  if (recentEventIds.size > 500) {
    const first = recentEventIds.values().next().value;
    if (first) recentEventIds.delete(first);
  }
  recentEventIds.add(eventId);
  return false;
}

function getVapidConfig() {
  const publicKey = process.env.VAPID_PUBLIC_KEY?.trim();
  const privateKey = process.env.VAPID_PRIVATE_KEY?.trim();
  const subject = process.env.VAPID_SUBJECT?.trim() || "mailto:contact@agentdaemon.xyz";
  if (!publicKey || !privateKey) return null;
  return { publicKey, privateKey, subject };
}

export function getVapidPublicKey(): string | null {
  return process.env.VAPID_PUBLIC_KEY?.trim() || null;
}

export function buildNotificationPayload(input: PushDispatchInput) {
  if (input.minimal) {
    return JSON.stringify({
      title: "AgentDaemon Test",
      body: "Android push delivery verification.",
      tag: `test-${input.deliveryId || Date.now()}`,
      url: "/admin/conversations",
      minimal: true,
      deliveryId: input.deliveryId ?? null,
      receiptToken: input.receiptToken ?? null,
      timestamp: Date.now(),
    });
  }

  const product = PRODUCT_REGISTRY[input.productSource] ?? PRODUCT_REGISTRY.agentdaemon;
  const visitor = input.visitorName?.trim() || "Anonymous Visitor";
  const previewText = input.preview?.trim()
    ? input.preview.trim().replace(/\s+/g, " ").slice(0, 140)
    : null;

  let title = `${product.name} — Activity`;
  let body = `Visitor: ${visitor}`;

  if (input.eventType === "human_request") {
    title = `${product.name} — Human support requested`;
    body = previewText
      ? `Visitor: ${visitor}\n${previewText}`
      : `Visitor: ${visitor}\nRequested to speak with your team.`;
  } else if (input.eventType === "new_conversation") {
    title = `${product.name} — New visitor conversation`;
    body = previewText
      ? `Visitor: ${visitor}\n${previewText}`
      : `Visitor: ${visitor}\nStarted a conversation on ${product.name}.`;
  } else if (input.eventType === "assigned") {
    title = `${product.name} — Conversation assigned`;
    body = `Visitor: ${visitor}\nAssigned to you.`;
  } else if (input.eventType === "new_message") {
    title = `${product.name} — New visitor message`;
    body = previewText
      ? `Visitor: ${visitor}\n${previewText}`
      : `Visitor: ${visitor}\nSent a message on ${product.name}.`;
  } else if (input.eventType === "website_unavailable") {
    title = `${product.name} — Website unavailable`;
    body = previewText || `${product.domain} failed its availability health check.`;
  } else if (input.eventType === "infra_error") {
    title = `${product.name} — Critical infrastructure error`;
    body = previewText || `A critical infrastructure error was detected on ${product.name}.`;
  } else if (input.eventType === "unusual_traffic") {
    title = `${product.name} — Unusual traffic`;
    body = previewText || `Unusual traffic spike detected on ${product.domain}.`;
  } else if (input.eventType === "deployment_failed") {
    title = `${product.name} — Failed deployment`;
    body = previewText || `A deployment failure was reported for ${product.name}.`;
  } else if (input.eventType === "api_degraded") {
    title = `${product.name} — API degradation`;
    body = previewText || `API latency or error degradation detected on ${product.name}.`;
  }

  const isInfraEvent = [
    "website_unavailable",
    "infra_error",
    "unusual_traffic",
    "deployment_failed",
    "api_degraded",
  ].includes(input.eventType);

  return JSON.stringify({
    title,
    body,
    tag: isInfraEvent
      ? `infra-${input.productSource}-${input.eventType}`
      : `conv-${input.conversationId}`,
    url: isInfraEvent
      ? input.eventType === "website_unavailable"
        ? "/admin/websites"
        : "/admin/infrastructure"
      : `/admin/conversations?id=${input.conversationId}`,
    conversationId: input.conversationId,
    productSource: input.productSource,
    eventType: input.eventType,
    eventId: input.eventId ?? null,
    deliveryId: input.deliveryId ?? null,
    receiptToken: input.receiptToken ?? null,
    timestamp: Date.now(),
  });
}

/**
 * Send Web Push notifications using Cloudflare Workers-compatible `fetch()`
 * paired with `web-push` RFC 8291 encryption & RFC 8292 VAPID signing.
 */
export async function dispatchPushNotifications(
  input: PushDispatchInput,
): Promise<PushDispatchResult> {
  if (rememberEventId(input.eventId)) {
    return { sent: 0, failed: 0, skipped: true, reason: "duplicate_event" };
  }

  const vapid = getVapidConfig();
  if (!vapid) {
    return { sent: 0, failed: 0, skipped: true, reason: "missing_vapid_config" };
  }

  try {
    const supabase = createServerClient();

    let targetAdminIds: string[] = [];
    if (input.assignedAdminId) {
      targetAdminIds = [input.assignedAdminId];
    } else {
      const { data: admins } = await supabase
        .from("profiles")
        .select("id")
        .eq("role", "admin");
      targetAdminIds = (admins ?? []).map((a) => a.id);
    }

    if (input.excludeAdminId) {
      targetAdminIds = targetAdminIds.filter((id) => id !== input.excludeAdminId);
    }

    if (targetAdminIds.length === 0) {
      return { sent: 0, failed: 0, skipped: true, reason: "no_target_admins" };
    }

    const { data: prefsRows } = await supabase
      .from("notification_preferences")
      .select("*")
      .in("admin_id", targetAdminIds);

    const prefsByAdmin = new Map(
      (prefsRows ?? []).map((p) => [p.admin_id, p]),
    );

    const eligibleAdminIds = targetAdminIds.filter((adminId) => {
      const p = prefsByAdmin.get(adminId);
      if (!p) return true;
      if (!p.enabled) return false;
      if (input.productSource === "agentdaemon" && !p.agentdaemon_enabled) return false;
      if (input.productSource === "arbiter" && !p.arbiter_enabled) return false;
      if (input.productSource === "incident-agent" && !p.incident_agent_enabled) return false;
      if (input.productSource === "gatehub" && !p.gatehub_enabled) return false;
      if (input.eventType === "human_request" && !p.human_request_enabled) return false;
      if (
        (input.eventType === "new_message" || input.eventType === "new_conversation") &&
        !p.new_message_enabled
      ) {
        return false;
      }
      if (input.eventType === "website_unavailable" && p.website_unavailable_enabled === false) return false;
      if (input.eventType === "infra_error" && p.infra_error_enabled === false) return false;
      if (input.eventType === "unusual_traffic" && p.unusual_traffic_enabled === false) return false;
      if (input.eventType === "deployment_failed" && p.deployment_failed_enabled === false) return false;
      if (input.eventType === "api_degraded" && p.api_degraded_enabled === false) return false;
      return true;
    });

    if (eligibleAdminIds.length === 0) {
      return { sent: 0, failed: 0, skipped: true, reason: "filtered_by_preferences" };
    }

    const { data: subs } = await supabase
      .from("push_subscriptions")
      .select("*")
      .in("admin_id", eligibleAdminIds);

    if (!subs || subs.length === 0) {
      return { sent: 0, failed: 0, skipped: true, reason: "no_subscriptions" };
    }

    const payload = buildNotificationPayload(input);
    let sent = 0;
    let failed = 0;
    const expiredEndpoints: string[] = [];
    const usedIds: string[] = [];
    const deliveries: PushDeliveryAttempt[] = [];

    await Promise.all(
      subs.map(async (sub) => {
        const host = (() => {
          try {
            return new URL(sub.endpoint).host;
          } catch {
            return "invalid-endpoint";
          }
        })();
        const deviceName = sub.device_name || "Device";

        try {
          const reqDetails = webpush.generateRequestDetails(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            payload,
            {
              TTL: 86400,
              urgency: "high",
              vapidDetails: {
                subject: vapid.subject,
                publicKey: vapid.publicKey,
                privateKey: vapid.privateKey,
              },
            },
          );

          const res = await fetch(reqDetails.endpoint, {
            method: reqDetails.method,
            headers: reqDetails.headers as Record<string, string>,
            body: reqDetails.body ? new Uint8Array(reqDetails.body) : undefined,
            signal: AbortSignal.timeout(8000),
          });

          if (res.status >= 200 && res.status < 300) {
            sent += 1;
            usedIds.push(sub.id);
            deliveries.push({ deviceName, host, ok: true, statusCode: res.status });
          } else {
            failed += 1;
            if (res.status === 404 || res.status === 410) {
              expiredEndpoints.push(sub.endpoint);
              deliveries.push({
                deviceName,
                host,
                ok: false,
                statusCode: res.status,
                reason: "expired_subscription",
              });
            } else {
              console.error(`[push] Push service rejected sub ${sub.id} with HTTP ${res.status}`);
              deliveries.push({
                deviceName,
                host,
                ok: false,
                statusCode: res.status,
                reason: `http_${res.status}`,
              });
            }
          }
        } catch (err) {
          failed += 1;
          const msg = err instanceof Error ? err.message : "delivery_error";
          console.error(`[push] Delivery failed for sub ${sub.id}:`, msg);
          deliveries.push({
            deviceName,
            host,
            ok: false,
            statusCode: 0,
            reason: msg,
          });
        }
      }),
    );

    if (expiredEndpoints.length > 0) {
      await supabase
        .from("push_subscriptions")
        .delete()
        .in("endpoint", expiredEndpoints);
    }

    if (usedIds.length > 0) {
      await supabase
        .from("push_subscriptions")
        .update({ last_used_at: new Date().toISOString() })
        .in("id", usedIds);
    }

    return { sent, failed, skipped: false, deliveries };
  } catch (err) {
    console.error("[push] dispatchPushNotifications error:", err);
    return { sent: 0, failed: 0, skipped: false, reason: "internal_error" };
  }
}
