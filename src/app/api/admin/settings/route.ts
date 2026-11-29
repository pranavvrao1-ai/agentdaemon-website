import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import type { ChatSettingsUpdate } from "@/lib/supabase/types";
import { requireAdmin } from "@/lib/auth";
import { isNonEmptyString, isOneOf, parseJsonBody, validationError } from "@/lib/validation";

/**
 * GET /api/admin/settings
 * Admin only: fetch chat settings.
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("chat_settings")
      .select("*")
      .limit(1)
      .single();

    if (error && error.code !== "PGRST116") {
      return NextResponse.json({ error: "Failed to load settings" }, { status: 500 });
    }

    return NextResponse.json({ settings: data ?? null });
  } catch (err) {
    console.error("GET /api/admin/settings error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * PATCH /api/admin/settings
 * Admin only: update chat settings (creates row if none exists).
 */
export async function PATCH(request: NextRequest) {
  try {
    const auth = await requireAdmin(request);
    if (!auth.authenticated) return auth.response;

    const body = await parseJsonBody<{
      welcomeMessage?: unknown;
      suggestedQuestions?: unknown;
      aiEnabled?: unknown;
      aiProvider?: unknown;
      aiModel?: unknown;
    }>(request);

    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const updates: ChatSettingsUpdate = {};
    const errors: Record<string, string> = {};

    if (body.welcomeMessage !== undefined) {
      if (!isNonEmptyString(body.welcomeMessage)) {
        errors.welcomeMessage = "welcomeMessage must be a non-empty string";
      } else {
        updates.welcome_message = body.welcomeMessage.trim();
      }
    }

    if (body.suggestedQuestions !== undefined) {
      if (
        !Array.isArray(body.suggestedQuestions) ||
        !body.suggestedQuestions.every((q) => typeof q === "string")
      ) {
        errors.suggestedQuestions = "suggestedQuestions must be an array of strings";
      } else {
        updates.suggested_questions = body.suggestedQuestions;
      }
    }

    if (body.aiEnabled !== undefined) {
      if (typeof body.aiEnabled !== "boolean") {
        errors.aiEnabled = "aiEnabled must be a boolean";
      } else {
        updates.ai_enabled = body.aiEnabled;
      }
    }

    if (body.aiProvider !== undefined) {
      if (!isOneOf(body.aiProvider, ["openai", "anthropic", "google"] as const)) {
        errors.aiProvider = "aiProvider must be openai, anthropic, or google";
      } else {
        updates.ai_provider = body.aiProvider;
      }
    }

    if (body.aiModel !== undefined) {
      if (body.aiModel === null || typeof body.aiModel === "string") {
        updates.ai_model = body.aiModel;
      } else {
        errors.aiModel = "aiModel must be a string or null";
      }
    }

    if (Object.keys(errors).length > 0) {
      return validationError(errors);
    }

    const supabase = createServerClient();
    const { data: existing } = await supabase
      .from("chat_settings")
      .select("id")
      .limit(1)
      .single();

    if (existing) {
      const { data, error } = await supabase
        .from("chat_settings")
        .update(updates)
        .eq("id", existing.id)
        .select("*")
        .single();

      if (error) {
        return NextResponse.json({ error: "Failed to update settings" }, { status: 500 });
      }
      return NextResponse.json({ settings: data });
    }

    const { data, error } = await supabase
      .from("chat_settings")
      .insert({
        welcome_message:
          updates.welcome_message ??
          "Hi there! I'm the Agent Daemon assistant. How can I help you today?",
        suggested_questions: updates.suggested_questions ?? [
          "What is Agent Daemon?",
          "How does Arbiter work?",
          "How can I get started?",
        ],
        ai_enabled: updates.ai_enabled ?? true,
        ai_provider: updates.ai_provider ?? "openai",
        ai_model: updates.ai_model ?? null,
      })
      .select("*")
      .single();

    if (error) {
      return NextResponse.json({ error: "Failed to create settings" }, { status: 500 });
    }

    return NextResponse.json({ settings: data }, { status: 201 });
  } catch (err) {
    console.error("PATCH /api/admin/settings error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
