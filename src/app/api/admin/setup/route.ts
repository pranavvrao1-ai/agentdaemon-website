import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { parseJsonBody, validationError } from "@/lib/validation";
import { runInitialSetup, type SetupAdminInput } from "@/lib/setup-bootstrap";

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

/**
 * GET /api/admin/setup
 * Returns whether initial admin setup is still required (never exposes admin details or secrets).
 */
export async function GET() {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ hasAdmins: false, configured: false });
  }

  try {
    const supabase = createServerClient();
    const { count, error } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true });

    if (error) {
      return NextResponse.json({ error: "Failed to check setup status" }, { status: 500 });
    }

    return NextResponse.json({
      hasAdmins: (count ?? 0) > 0,
      configured: true,
    });
  } catch (err) {
    console.error("GET /api/admin/setup error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

/**
 * POST /api/admin/setup
 * Bootstrap the initial founder admin accounts (1 or 2 accounts).
 * Protected by server-only `ADMIN_SETUP_SECRET` + concurrency lock + zero-profile check.
 */
export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
    }

    const body = await parseJsonBody<
      SetupAdminInput & { admins?: unknown; setupSecret?: unknown }
    >(request);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const providedSecret =
      typeof body.setupSecret === "string"
        ? body.setupSecret
        : request.headers.get("x-setup-secret");

    const rawAdmins: SetupAdminInput[] = Array.isArray(body.admins)
      ? (body.admins as SetupAdminInput[])
      : [body];

    const supabase = createServerClient();

    const result = await runInitialSetup({
      providedSecret,
      configuredSecret: process.env.ADMIN_SETUP_SECRET,
      rawAdmins,
      store: {
        claimBootstrap: async () => {
          const { data, error } = await (
            supabase as unknown as {
              rpc: (fn: string) => Promise<{ data: string | null; error: { message?: string } | null }>;
            }
          ).rpc("claim_admin_bootstrap");
          if (error) {
            throw new Error(error.message || "Bootstrap lock failed");
          }
          if (data === "already_completed") return "already_completed";
          if (data === "in_progress") return "in_progress";
          return "claimed";
        },
        completeBootstrap: async () => {
          await (
            supabase as unknown as {
              from: (t: string) => {
                update: (v: Record<string, unknown>) => { eq: (c: string, val: number) => Promise<unknown> };
              };
            }
          )
            .from("admin_bootstrap_state")
            .update({ completed: true, locked: true })
            .eq("id", 1);
        },
        releaseBootstrap: async () => {
          await (
            supabase as unknown as {
              from: (t: string) => {
                update: (v: Record<string, unknown>) => { eq: (c: string, val: number) => Promise<unknown> };
              };
            }
          )
            .from("admin_bootstrap_state")
            .update({ locked: false, locked_at: null })
            .eq("id", 1);
        },
        countProfiles: async () => {
          const { count, error } = await supabase
            .from("profiles")
            .select("*", { count: "exact", head: true });
          return { count, error: error?.message ?? null };
        },
        createFounder: async (admin) => {
          const { data: authData, error: authError } = await supabase.auth.admin.createUser({
            email: admin.email,
            password: admin.password,
            email_confirm: true,
          });
          if (authError || !authData.user) {
            return {
              error: authError?.message || "Failed to create auth user",
              status: 400,
            };
          }

          const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .insert({
              id: authData.user.id,
              name: admin.name,
              email: admin.email,
              role: "admin",
              display_name: admin.displayName,
            })
            .select("*")
            .single();

          if (profileError || !profile) {
            await supabase.auth.admin.deleteUser(authData.user.id).catch(() => {});
            return { error: "Failed to create admin profile", status: 500 };
          }

          return { userId: authData.user.id, profile };
        },
        deleteAuthUser: async (userId) => {
          await supabase.auth.admin.deleteUser(userId);
        },
      },
    });

    if (!result.ok) {
      if (result.errors) return validationError(result.errors);
      return NextResponse.json({ error: result.error }, { status: result.status });
    }

    return NextResponse.json({ profiles: result.profiles }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/setup error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
