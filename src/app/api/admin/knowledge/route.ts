import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/auth";
import { invalidateKnowledgeCache } from "@/lib/ai";
import { isNonEmptyString, isUuid, parseJsonBody, truncate, validationError } from "@/lib/validation";

/**
 * GET /api/admin/knowledge
 * Admin only: list all knowledge sources.
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("knowledge_sources")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      return NextResponse.json({ error: "Failed to load knowledge sources" }, { status: 500 });
    }

    return NextResponse.json({ sources: data ?? [] });
  } catch (err) {
    console.error("GET /api/admin/knowledge error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/admin/knowledge
 * Admin only: create a new knowledge source.
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const body = await parseJsonBody<{
      title?: unknown;
      content?: unknown;
      sourceType?: unknown;
      isActive?: unknown;
    }>(request);

    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const errors: Record<string, string> = {};
    if (!isNonEmptyString(body.title)) errors.title = "title is required";
    if (!isNonEmptyString(body.content)) errors.content = "content is required";
    if (Object.keys(errors).length > 0) return validationError(errors);

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("knowledge_sources")
      .insert({
        title: truncate((body.title as string).trim(), 200),
        content: (body.content as string).trim(),
        source_type:
          typeof body.sourceType === "string" && body.sourceType.trim()
            ? body.sourceType.trim()
            : "manual",
        is_active: typeof body.isActive === "boolean" ? body.isActive : true,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to create knowledge source" }, { status: 500 });
    }

    invalidateKnowledgeCache();
    return NextResponse.json({ source: data }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/knowledge error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/knowledge?id=<uuid>
 * Admin only: delete a knowledge source.
 */
export async function DELETE(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const id = new URL(request.url).searchParams.get("id");
    if (!isUuid(id)) {
      return validationError({ id: "Valid id query parameter is required" });
    }

    const supabase = createServerClient();
    const { error } = await supabase.from("knowledge_sources").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: "Failed to delete knowledge source" }, { status: 500 });
    }

    invalidateKnowledgeCache();
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/admin/knowledge error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
