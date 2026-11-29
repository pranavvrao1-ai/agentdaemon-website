import { createServerClient } from "@/lib/supabase/server";
import type { ProductSource } from "@/lib/products";

export type AuditInput = {
  productSource?: ProductSource | "ecosystem";
  actorId?: string | null;
  actorName?: string | null;
  action: string;
  targetType?: string;
  targetId?: string;
  result?: "success" | "failure" | "warning";
  metadata?: Record<string, unknown>;
};

export async function recordAuditLog(input: AuditInput): Promise<void> {
  try {
    const supabase = createServerClient();
    await supabase.from("audit_logs").insert({
      product_source: input.productSource ?? "ecosystem",
      actor_id: input.actorId ?? null,
      actor_name: input.actorName ?? null,
      action: input.action,
      target_type: input.targetType ?? null,
      target_id: input.targetId ?? null,
      result: input.result ?? "success",
      metadata: input.metadata ?? {},
    });
  } catch (err) {
    console.error("[audit] Failed to record audit log:", err);
  }
}
