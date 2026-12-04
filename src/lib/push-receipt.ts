import { createHmac, createHash, timingSafeEqual } from "node:crypto";
import { createServerClient } from "@/lib/supabase/server";

export const RECEIPT_STAGES = [
  "CREATED",
  "SUBSCRIPTION_MATCHED",
  "FCM_ACCEPTED",
  "FCM_REJECTED",
  "PUSH_EVENT_RECEIVED",
  "PAYLOAD_PARSED",
  "SHOW_NOTIFICATION_STARTED",
  "SHOW_NOTIFICATION_RESOLVED",
  "SHOW_NOTIFICATION_FAILED",
  "NOTIFICATION_CLICKED",
  "TIMED_OUT",
] as const;

export type ReceiptStage = (typeof RECEIPT_STAGES)[number];

export function isReceiptStage(value: unknown): value is ReceiptStage {
  return typeof value === "string" && (RECEIPT_STAGES as readonly string[]).includes(value);
}

/**
 * Non-reversible 12-char SHA-256 fingerprint of a push subscription endpoint.
 * Safe to log and compare in the UI without exposing the actual FCM URL.
 */
export function fingerprintEndpoint(endpoint: string): string {
  return createHash("sha256").update(endpoint).digest("hex").slice(0, 12);
}

function getReceiptSigningKey(): string {
  return (
    process.env.VAPID_PRIVATE_KEY?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    "dev-receipt-key"
  );
}

export function signDeliveryReceiptToken(deliveryId: string): string {
  return createHmac("sha256", getReceiptSigningKey())
    .update(`delivery:${deliveryId}`)
    .digest("hex");
}

export function verifyDeliveryReceiptToken(deliveryId: string, token: unknown): boolean {
  if (typeof token !== "string" || token.length === 0) return false;
  const expected = signDeliveryReceiptToken(deliveryId);
  const a = Buffer.from(token, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

export async function recordPushReceipt(params: {
  deliveryId: string;
  stage: ReceiptStage;
  actorId?: string | null;
  actorName?: string | null;
  detail?: Record<string, unknown>;
}): Promise<void> {
  try {
    const supabase = createServerClient();
    await supabase.from("audit_logs").insert({
      product_source: "ecosystem",
      actor_id: params.actorId ?? null,
      actor_name: params.actorName ?? "Service Worker",
      action: `push_receipt:${params.stage}`,
      target_type: "push_delivery",
      target_id: params.deliveryId,
      result:
        params.stage === "FCM_REJECTED" ||
        params.stage === "SHOW_NOTIFICATION_FAILED" ||
        params.stage === "TIMED_OUT"
          ? "failure"
          : "success",
      metadata: {
        stage: params.stage,
        ...(params.detail ?? {}),
      },
    });
  } catch (err) {
    console.error("[push-receipt] Failed to store receipt:", err);
  }
}

export async function getPushReceipts(deliveryId: string) {
  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("audit_logs")
    .select("id, action, result, metadata, created_at")
    .eq("target_type", "push_delivery")
    .eq("target_id", deliveryId)
    .order("created_at", { ascending: true });

  if (error) return [];
  return (data ?? []).map((row) => ({
    id: row.id,
    stage:
      (row.metadata && typeof row.metadata === "object" && "stage" in row.metadata
        ? String((row.metadata as { stage?: unknown }).stage)
        : row.action.replace("push_receipt:", "")) as ReceiptStage,
    result: row.result,
    metadata: row.metadata,
    created_at: row.created_at,
  }));
}
