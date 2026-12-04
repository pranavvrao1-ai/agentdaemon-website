import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { dispatchPushNotifications } from "@/lib/push";
import { recordPushReceipt, signDeliveryReceiptToken } from "@/lib/push-receipt";
import { parseJsonBody } from "@/lib/validation";

/**
 * POST /api/admin/push/test
 * Admin only: send a tracked test Web Push notification to the current admin's devices.
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const body = await parseJsonBody<{ minimal?: unknown }>(request);
    const minimal = Boolean(body?.minimal);
    const deliveryId = randomUUID();
    const receiptToken = signDeliveryReceiptToken(deliveryId);

    await recordPushReceipt({
      deliveryId,
      stage: "CREATED",
      actorId: auth.user.id,
      actorName: auth.user.display_name || auth.user.name,
      detail: { minimal },
    });

    const result = await dispatchPushNotifications({
      conversationId: "00000000-0000-0000-0000-000000000000",
      productSource: "agentdaemon",
      eventType: "new_message",
      visitorName: "Test Notification",
      preview: `Hello ${auth.user.display_name || auth.user.name}, push delivery is active!`,
      assignedAdminId: auth.user.id,
      deliveryId,
      receiptToken,
      minimal,
    });

    if (result.deliveries && result.deliveries.length > 0) {
      await recordPushReceipt({
        deliveryId,
        stage: "SUBSCRIPTION_MATCHED",
        actorId: auth.user.id,
        actorName: auth.user.display_name || auth.user.name,
        detail: { count: result.deliveries.length },
      });

      const anyAccepted = result.deliveries.some((d) => d.ok);
      await recordPushReceipt({
        deliveryId,
        stage: anyAccepted ? "FCM_ACCEPTED" : "FCM_REJECTED",
        actorId: auth.user.id,
        actorName: auth.user.display_name || auth.user.name,
        detail: {
          statusCodes: result.deliveries.map((d) => d.statusCode),
          hosts: result.deliveries.map((d) => d.host),
        },
      });
    }

    return NextResponse.json({
      deliveryId,
      minimal,
      ...result,
    });
  } catch (err) {
    console.error("POST /api/admin/push/test error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
