import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import type { FaqEntryUpdate } from "@/lib/supabase/types";
import { requireAdmin } from "@/lib/auth";
import { invalidateKnowledgeCache } from "@/lib/ai";
import { isNonEmptyString, isUuid, parseJsonBody, truncate, validationError } from "@/lib/validation";

/**
 * GET /api/admin/faq
 * Admin only: list all FAQ entries.
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("faq_entries")
      .select("*")
      .order("sort_order", { ascending: true });

    if (error) {
      return NextResponse.json({ error: "Failed to load FAQs" }, { status: 500 });
    }

    return NextResponse.json({ faqs: data ?? [] });
  } catch (err) {
    console.error("GET /api/admin/faq error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/admin/faq
 * Admin only: create a new FAQ entry.
 */
export async function POST(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const body = await parseJsonBody<{
      question?: unknown;
      answer?: unknown;
      category?: unknown;
      isPublished?: unknown;
      sortOrder?: unknown;
    }>(request);

    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const errors: Record<string, string> = {};
    if (!isNonEmptyString(body.question)) errors.question = "question is required";
    if (!isNonEmptyString(body.answer)) errors.answer = "answer is required";
    if (Object.keys(errors).length > 0) return validationError(errors);

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("faq_entries")
      .insert({
        question: truncate((body.question as string).trim(), 500),
        answer: (body.answer as string).trim(),
        category:
          typeof body.category === "string" && body.category.trim()
            ? body.category.trim()
            : null,
        is_published: typeof body.isPublished === "boolean" ? body.isPublished : false,
        sort_order: typeof body.sortOrder === "number" ? body.sortOrder : 0,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to create FAQ" }, { status: 500 });
    }

    invalidateKnowledgeCache();
    return NextResponse.json({ faq: data }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/faq error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/faq
 * Admin only: update an existing FAQ entry.
 */
export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const body = await parseJsonBody<{
      id?: unknown;
      question?: unknown;
      answer?: unknown;
      category?: unknown;
      isPublished?: unknown;
      sortOrder?: unknown;
    }>(request);

    if (!body || !isUuid(body.id)) {
      return validationError({ id: "Valid id UUID is required" });
    }

    const updates: FaqEntryUpdate = {};
    if (isNonEmptyString(body.question)) updates.question = truncate(body.question.trim(), 500);
    if (isNonEmptyString(body.answer)) updates.answer = body.answer.trim();
    if (body.category !== undefined) {
      updates.category = typeof body.category === "string" ? body.category.trim() : null;
    }
    if (typeof body.isPublished === "boolean") updates.is_published = body.isPublished;
    if (typeof body.sortOrder === "number") updates.sort_order = body.sortOrder;

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("faq_entries")
      .update(updates)
      .eq("id", body.id)
      .select("*")
      .single();

    if (error || !data) {
      return NextResponse.json({ error: "FAQ entry not found" }, { status: 404 });
    }

    invalidateKnowledgeCache();
    return NextResponse.json({ faq: data });
  } catch (err) {
    console.error("PATCH /api/admin/faq error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * DELETE /api/admin/faq?id=<uuid>
 * Admin only: delete an FAQ entry.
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
    const { error } = await supabase.from("faq_entries").delete().eq("id", id);

    if (error) {
      return NextResponse.json({ error: "Failed to delete FAQ" }, { status: 500 });
    }

    invalidateKnowledgeCache();
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("DELETE /api/admin/faq error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
