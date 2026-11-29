import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { dispatchPushNotifications } from "@/lib/push";

/**
 * POST /api/admin/push/test
 * Admin only: send a test Web Push notification to the current admin's devices.
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const result = await dispatchPushNotifications({
      conversationId: "00000000-0000-0000-0000-000000000000",
      productSource: "agentdaemon",
      eventType: "new_message",
      visitorName: "Test Notification",
      preview: `Hello ${auth.user.display_name || auth.user.name}, push delivery is active!`,
      assignedAdminId: auth.user.id,
    });

    return NextResponse.json(result);
  } catch (err) {
    console.error("POST /api/admin/push/test error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
