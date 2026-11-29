import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import { isEmail, isNonEmptyString, parseJsonBody, truncate, validationError } from "@/lib/validation";

function isSupabaseConfigured(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY,
  );
}

/**
 * GET /api/admin/setup
 * Returns whether initial admin setup is still required (never exposes admin details).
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

type AdminInput = {
  email?: unknown;
  password?: unknown;
  name?: unknown;
  displayName?: unknown;
};

/**
 * POST /api/admin/setup
 * Bootstrap the initial founder admin accounts (1 or 2 accounts).
 * Protected: only works when the `profiles` table has zero rows.
 */
export async function POST(request: NextRequest) {
  try {
    if (!isSupabaseConfigured()) {
      return NextResponse.json({ error: "Supabase is not configured" }, { status: 503 });
    }

    const supabase = createServerClient();

    // Check if any profiles already exist
    const { count, error: countError } = await supabase
      .from("profiles")
      .select("*", { count: "exact", head: true });

    if (countError) {
      return NextResponse.json(
        { error: "Failed to check existing admins" },
        { status: 500 },
      );
    }

    if ((count ?? 0) > 0) {
      return NextResponse.json(
        { error: "Setup already completed: admin accounts already exist" },
        { status: 403 },
      );
    }

    const body = await parseJsonBody<AdminInput & { admins?: unknown }>(request);
    if (!body) {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const rawAdmins: AdminInput[] = Array.isArray(body.admins)
      ? (body.admins as AdminInput[])
      : [body];

    if (rawAdmins.length === 0 || rawAdmins.length > 2) {
      return validationError({
        admins: "Provide 1 or 2 initial founder admin accounts",
      });
    }

    const errors: Record<string, string> = {};
    const parsedAdmins: Array<{
      email: string;
      password: string;
      name: string;
      displayName: string;
    }> = [];
    const seenEmails = new Set<string>();

    rawAdmins.forEach((item, idx) => {
      const prefix = rawAdmins.length > 1 ? `admins.${idx}.` : "";
      if (!isEmail(item?.email)) errors[`${prefix}email`] = "Valid email is required";
      if (typeof item?.password !== "string" || item.password.length < 8) {
        errors[`${prefix}password`] = "Password must be at least 8 characters";
      }
      if (!isNonEmptyString(item?.name)) errors[`${prefix}name`] = "Name is required";

      if (isEmail(item?.email) && typeof item?.password === "string" && isNonEmptyString(item?.name)) {
        const email = item.email.trim().toLowerCase();
        if (seenEmails.has(email)) {
          errors[`${prefix}email`] = "Founder emails must be distinct";
        }
        seenEmails.add(email);
        const name = truncate(item.name.trim(), 120);
        const displayName = isNonEmptyString(item.displayName)
          ? truncate(item.displayName.trim(), 120)
          : name;
        parsedAdmins.push({ email, password: item.password, name, displayName });
      }
    });

    if (Object.keys(errors).length > 0) {
      return validationError(errors);
    }

    const createdUserIds: string[] = [];
    const createdProfiles = [];

    for (const admin of parsedAdmins) {
      const { data: authData, error: authError } = await supabase.auth.admin.createUser({
        email: admin.email,
        password: admin.password,
        email_confirm: true,
      });

      if (authError || !authData.user) {
        // Rollback previously created users
        for (const uid of createdUserIds) {
          await supabase.auth.admin.deleteUser(uid).catch(() => {});
        }
        return NextResponse.json(
          { error: authError?.message || "Failed to create auth user" },
          { status: 400 },
        );
      }

      createdUserIds.push(authData.user.id);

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
        for (const uid of createdUserIds) {
          await supabase.auth.admin.deleteUser(uid).catch(() => {});
        }
        return NextResponse.json(
          { error: "Failed to create admin profile" },
          { status: 500 },
        );
      }

      createdProfiles.push(profile);
    }

    return NextResponse.json({ profiles: createdProfiles }, { status: 201 });
  } catch (err) {
    console.error("POST /api/admin/setup error:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
