import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { handleCorsOptions, withCors } from "@/lib/cors";
import { isProductSource } from "@/lib/products";

export function OPTIONS(request: NextRequest) {
  return handleCorsOptions(request);
}

/**
 * GET /api/public/site-config?product=agentdaemon
 * Read-only public configuration for maintenance/announcement/widget state.
 */
export async function GET(request: NextRequest) {
  try {
    const productParam = new URL(request.url).searchParams.get("product");
    const product = isProductSource(productParam) ? productParam : "agentdaemon";
    const supabase = createServerClient();

    const { data } = await supabase
      .from("website_configs")
      .select("product_source, maintenance_mode, banner_enabled, banner_text, widget_enabled")
      .eq("product_source", product)
      .maybeSingle();

    return withCors(
      request,
      NextResponse.json(
        data ?? {
          product_source: product,
          maintenance_mode: false,
          banner_enabled: false,
          banner_text: "",
          widget_enabled: true,
        },
      ),
    );
  } catch {
    return NextResponse.json({
      product_source: "agentdaemon",
      maintenance_mode: false,
      banner_enabled: false,
      banner_text: "",
      widget_enabled: true,
    });
  }
}
