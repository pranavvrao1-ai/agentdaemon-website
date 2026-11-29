import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getVapidPublicKey } from "@/lib/push";

/**
 * GET /api/admin/push/vapid
 * Admin only: returns the public VAPID key for Web Push subscription.
 */
export async function GET(request: NextRequest) {
  const auth = await requireAdmin(request);
  if (!auth.authenticated) return auth.response;

  const publicKey = getVapidPublicKey();
  return NextResponse.json({
    configured: Boolean(publicKey && process.env.VAPID_PRIVATE_KEY),
    publicKey,
  });
}
