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
};

let vapidConfigured = false;

function ensureVapid(): boolean {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:contact@agentdaemon.xyz";

  if (!publicKey || !privateKey) {
    return false;
  }

  if (!vapidConfigured) {
    webpush.setVapidDetails(subject, publicKey, privateKey);
    vapidConfigured = true;
  }
  return true;
}

export function getVapidPublicKey(): string | null {
  return process.env.VAPID_PUBLIC_KEY || null;
}

function buildNotificationPayload(input: PushDispatchInput) {
  const product = PRODUCT_REGISTRY[input.productSource] ?? PRODUCT_REGISTRY.agentdaemon;
  const visitor = input.visitorName?.trim() || "Visitor";
  const previewText = input.preview?.trim()
    ? input.preview.trim().slice(0, 120)
    : null;

  let title = `${product.name}: New activity`;
  let body = `Update on ${product.name}.`;

  if (input.eventType === "human_request") {
    title = `${product.name} — Human support requested`;
    body = `${visitor} on ${product.name} wants to speak with your team.`;
  } else if (input.eventType === "new_conversation") {
    title = `${product.name} — New customer message`;
    body = previewText ? `${visitor}: ${previewText}` : `A visitor started a chat on ${product.name}.`;
  } else if (input.eventType === "assigned") {
    title = `${product.name} — Conversation assigned`;
    body = `${visitor}'s conversation was assigned to you.`;
  } else if (input.eventType === "new_message") {
    title = `${product.name} — New support reply`;
    body = previewText ? `${visitor}: ${previewText}` : `${visitor} replied on ${product.name}.`;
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
      : `conv-${input.conversationId}-${input.eventType}`,
    url: isInfraEvent
      ? input.eventType === "website_unavailable"
        ? "/admin/websites"
        : "/admin/infrastructure"
      : `/admin/conversations?id=${input.conversationId}`,
    conversationId: input.conversationId,
    productSource: input.productSource,
    eventType: input.eventType,
    timestamp: Date.now(),
  });
}

/**
 * Send Web Push notifications to eligible admin devices.
 * Respects per-admin notification preferences, never notifies the acting admin
 * of their own action, and deletes expired (404/410) subscriptions automatically.
 */
export async function dispatchPushNotifications(
  input: PushDispatchInput,
): Promise<{ sent: number; failed: number; skipped: boolean }> {
  if (!ensureVapid()) {
    return { sent: 0, failed: 0, skipped: true };
  }

  try {
    const supabase = createServerClient();

    // Target either the assigned admin (if assigned) or all admins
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
      return { sent: 0, failed: 0, skipped: true };
    }

    // Load notification preferences for target admins
    const { data: prefsRows } = await supabase
      .from("notification_preferences")
      .select("*")
      .in("admin_id", targetAdminIds);

    const prefsByAdmin = new Map(
      (prefsRows ?? []).map((p) => [p.admin_id, p]),
    );

    const eligibleAdminIds = targetAdminIds.filter((adminId) => {
      const p = prefsByAdmin.get(adminId);
      if (!p) return true; // default: all notifications enabled
      if (!p.enabled) return false;
      if (input.productSource === "agentdaemon" && !p.agentdaemon_enabled) return false;
      if (input.productSource === "arbiter" && !p.arbiter_enabled) return false;
      if (input.productSource === "incident-agent" && !p.incident_agent_enabled) return false;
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
      return { sent: 0, failed: 0, skipped: true };
    }

    const { data: subs } = await supabase
      .from("push_subscriptions")
      .select("*")
      .in("admin_id", eligibleAdminIds);

    if (!subs || subs.length === 0) {
      return { sent: 0, failed: 0, skipped: true };
    }

    const payload = buildNotificationPayload(input);
    let sent = 0;
    let failed = 0;
    const expiredEndpoints: string[] = [];
    const usedIds: string[] = [];

    await Promise.all(
      subs.map(async (sub) => {
        try {
          await webpush.sendNotification(
            {
              endpoint: sub.endpoint,
              keys: { p256dh: sub.p256dh, auth: sub.auth },
            },
            payload,
          );
          sent += 1;
          usedIds.push(sub.id);
        } catch (err: unknown) {
          failed += 1;
          const statusCode =
            err && typeof err === "object" && "statusCode" in err
              ? Number((err as { statusCode?: number }).statusCode)
              : 0;
          if (statusCode === 404 || statusCode === 410) {
            expiredEndpoints.push(sub.endpoint);
          } else {
            console.error("[push] Delivery failed for sub", sub.id, err);
          }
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

    return { sent, failed, skipped: false };
  } catch (err) {
    console.error("[push] dispatchPushNotifications error:", err);
    return { sent: 0, failed: 0, skipped: false };
  }
}
