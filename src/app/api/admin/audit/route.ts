import { NextRequest, NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { createServerClient } from "@/lib/supabase/server";
import { isProductSource } from "@/lib/products";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const { searchParams } = new URL(request.url);
    const productParam = searchParams.get("product");
    const limit = Math.min(100, Math.max(10, Number(searchParams.get("limit") ?? 50)));

    const supabase = createServerClient();
    let query = supabase
      .from("audit_logs")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(limit);

    if (isProductSource(productParam) || productParam === "ecosystem") {
      query = query.eq("product_source", productParam);
    }

    const { data, error } = await query;
    if (error) {
      return NextResponse.json({ logs: [], available: false });
    }

    return NextResponse.json({ logs: data ?? [], available: true });
  } catch (err) {
    console.error("GET /api/admin/audit error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
