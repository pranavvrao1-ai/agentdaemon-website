import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { isOriginAllowed } from "@/lib/products";
import { checkDistributedRateLimit, rateLimitResponse } from "@/lib/rate-limit";
import { isUuid, parseJsonBody, truncate, validationError } from "@/lib/validation";
import {
  getPushReceipts,
  isReceiptStage,
  recordPushReceipt,
  verifyDeliveryReceiptToken,
} from "@/lib/push-receipt";

/**
 * GET /api/admin/push/receipt?deliveryId=<uuid>
 * Admin only: fetch delivery lifecycle receipts for a test push.
 */
export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (!auth.authenticated) return auth.response;

  const deliveryId = new URL(request.url).searchParams.get("deliveryId");
  if (!deliveryId || !isUuid(deliveryId)) {
    return validationError({ deliveryId: "Valid deliveryId UUID is required" });
  }

  const receipts = await getPushReceipts(deliveryId);
  return NextResponse.json({ deliveryId, receipts });
}

/**
 * POST /api/admin/push/receipt
 * Authenticated by admin Bearer token OR delivery-scoped HMAC receiptToken
 * (allowing closed-PWA service worker push events to report lifecycle stages).
 */
export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    if (origin && !isOriginAllowed(origin)) {
      return NextResponse.json({ error: "Untrusted origin" }, { status: 403 });
    }

    const ip =
      request.headers.get("cf-connecting-ip")?.trim() ||
      request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown";
    const rl = await checkDistributedRateLimit(
      `push-receipt:${ip}`,
      60,
      60_000,
    );
    if (!rl.allowed) {
      return rateLimitResponse(rl);
    }

    const body = await parseJsonBody<{
      deliveryId?: unknown;
      stage?: unknown;
      receiptToken?: unknown;
      detail?: Record<string, unknown>;
    }>(request);

    if (!body || !isUuid(body.deliveryId) || !isReceiptStage(body.stage)) {
      return validationError({ receipt: "Valid deliveryId and stage are required" });
    }

    const authHeader = request.headers.get("authorization");
    let authorized = false;
    let actorId: string | null = null;
    let actorName = "Service Worker";

    if (authHeader?.startsWith("Bearer ")) {
      const auth = await requireAdmin(request);
      if (auth.authenticated) {
        authorized = true;
        actorId = auth.user.id;
        actorName = auth.user.display_name || auth.user.name;
      }
    } else if (verifyDeliveryReceiptToken(body.deliveryId, body.receiptToken)) {
      authorized = true;
    }

    if (!authorized) {
      return NextResponse.json({ error: "Unauthorized receipt" }, { status: 401 });
    }

    // Idempotency: avoid duplicate stage rows for the same deliveryId
    const existing = await getPushReceipts(body.deliveryId);
    if (existing.some((r) => r.stage === body.stage)) {
      return NextResponse.json({ recorded: false, duplicate: true });
    }

    const safeDetail: Record<string, unknown> = {};
    if (body.detail && typeof body.detail === "object") {
      if (typeof body.detail.swVersion === "string") {
        safeDetail.swVersion = truncate(body.detail.swVersion, 40);
      }
      if (typeof body.detail.errorName === "string") {
        safeDetail.errorName = truncate(body.detail.errorName, 80);
      }
      if (typeof body.detail.errorMessage === "string") {
        safeDetail.errorMessage = truncate(body.detail.errorMessage, 200);
      }
      if (typeof body.detail.fallbackUsed === "boolean") {
        safeDetail.fallbackUsed = body.detail.fallbackUsed;
      }
    }

    await recordPushReceipt({
      deliveryId: body.deliveryId,
      stage: body.stage,
      actorId,
      actorName,
      detail: safeDetail,
    });

    return NextResponse.json({ recorded: true }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/push/receipt error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
