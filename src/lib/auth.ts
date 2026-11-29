import { NextRequest, NextResponse } from "next/server";
import { createServerClient } from "@/lib/supabase/server";
import type { Profile } from "@/lib/supabase/types";

export type AuthResult =
  | { authenticated: true; user: Profile }
  | { authenticated: false; response: NextResponse };

/**
 * Verify that the request carries a valid Supabase admin session.
 *
 * Usage in an API route:
 * ```ts
 * const auth = await requireAdmin(request);
 * if (!auth.authenticated) return auth.response;
 * const admin = auth.user;
 * ```
 */
export async function requireAdmin(request: NextRequest): Promise<AuthResult> {
  const authHeader = request.headers.get("authorization");

  if (!authHeader?.startsWith("Bearer ")) {
    return {
      authenticated: false,
      response: NextResponse.json(
        { error: "Missing or invalid Authorization header" },
        { status: 401 },
      ),
    };
  }

  const token = authHeader.replace("Bearer ", "");
  const supabase = createServerClient();

  // Verify the JWT and get the user
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);

  if (authError || !user) {
    return {
      authenticated: false,
      response: NextResponse.json(
        { error: "Invalid or expired token" },
        { status: 401 },
      ),
    };
  }

  // Check profile exists and has admin role
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (profileError || !profile) {
    return {
      authenticated: false,
      response: NextResponse.json(
        { error: "Profile not found" },
        { status: 403 },
      ),
    };
  }

  if (profile.role !== "admin") {
    return {
      authenticated: false,
      response: NextResponse.json(
        { error: "Admin access required" },
        { status: 403 },
      ),
    };
  }

  return { authenticated: true, user: profile as Profile };
}

/**
 * Validate a visitor session token and return the associated session.
 */
export async function validateSessionToken(sessionToken: string | null) {
  if (!sessionToken) return null;

  const supabase = createServerClient();
  const { data, error } = await supabase
    .from("visitor_sessions")
    .select("*")
    .eq("session_token", sessionToken)
    .single();

  if (error || !data) return null;

  // Update last_seen_at
  await supabase
    .from("visitor_sessions")
    .update({ last_seen_at: new Date().toISOString() })
    .eq("id", data.id);

  return data;
}
