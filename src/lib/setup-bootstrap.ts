import { timingSafeEqual } from "node:crypto";

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isEmail(value: unknown): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

function truncate(value: string, maxLength: number): string {
  return value.length > maxLength ? value.slice(0, maxLength) : value;
}

export type SetupAdminInput = {
  email?: unknown;
  password?: unknown;
  name?: unknown;
  displayName?: unknown;
};

export type SetupResult =
  | { ok: true; status: 201; profiles: unknown[] }
  | { ok: false; status: 400 | 403 | 409 | 500 | 503; error: string; errors?: Record<string, string> };

export type BootstrapClaimStatus = "claimed" | "in_progress" | "already_completed";

export type SetupStoreAdapter = {
  claimBootstrap?: () => Promise<BootstrapClaimStatus>;
  completeBootstrap?: () => Promise<void>;
  releaseBootstrap?: () => Promise<void>;
  countProfiles: () => Promise<{ count: number | null; error: string | null }>;
  createFounder: (input: {
    email: string;
    password: string;
    name: string;
    displayName: string;
  }) => Promise<{ userId?: string; profile?: unknown; error?: string; status?: 400 | 500 }>;
  deleteAuthUser: (userId: string) => Promise<void>;
};

/**
 * Constant-time comparison for the one-time `ADMIN_SETUP_SECRET`.
 * Never logs or returns the expected secret.
 */
export function verifySetupSecret(
  provided: unknown,
  configured: string | undefined,
): boolean {
  const expected = configured?.trim();
  if (!expected || expected.length < 16) return false;
  if (typeof provided !== "string" || provided.length === 0) return false;

  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");

  if (a.length !== b.length) {
    // Perform a dummy constant-time comparison to avoid leaking length via timing
    timingSafeEqual(b, b);
    return false;
  }

  return timingSafeEqual(a, b);
}

// Local in-process guard (complements the cross-instance DB lock in `claimBootstrap`)
let setupInProgress = false;

/**
 * Execute the one-time founder bootstrap flow with:
 * - Server-only `ADMIN_SETUP_SECRET` validation (constant-time)
 * - Cross-instance atomic DB lock (`claimBootstrap`) + in-process mutex
 * - Permanent lockout once completed or >= 1 profile exists (403)
 * - Hard cap of 2 founder accounts (400 if > 2)
 * - Full rollback of Auth users + profiles + lock release on any failure
 */
export async function runInitialSetup(params: {
  providedSecret: unknown;
  configuredSecret: string | undefined;
  rawAdmins: SetupAdminInput[];
  store: SetupStoreAdapter;
}): Promise<SetupResult> {
  const expected = params.configuredSecret?.trim();
  if (!expected || expected.length < 16) {
    return {
      ok: false,
      status: 503,
      error: "Initial setup is disabled: ADMIN_SETUP_SECRET is not configured on the server",
    };
  }

  if (!verifySetupSecret(params.providedSecret, expected)) {
    return {
      ok: false,
      status: 403,
      error: "Invalid bootstrap secret",
    };
  }

  if (setupInProgress) {
    return {
      ok: false,
      status: 409,
      error: "Setup is already in progress",
    };
  }

  setupInProgress = true;
  let dbClaimed = false;
  let completed = false;

  try {
    if (params.store.claimBootstrap) {
      const claim = await params.store.claimBootstrap();
      if (claim === "already_completed") {
        return {
          ok: false,
          status: 403,
          error: "Setup already completed: admin accounts already exist",
        };
      }
      if (claim === "in_progress") {
        return {
          ok: false,
          status: 409,
          error: "Setup is already in progress on another instance",
        };
      }
      dbClaimed = true;
    }

    const { count, error: countError } = await params.store.countProfiles();
    if (countError) {
      return { ok: false, status: 500, error: "Failed to check existing admins" };
    }

    if ((count ?? 0) > 0) {
      return {
        ok: false,
        status: 403,
        error: "Setup already completed: admin accounts already exist",
      };
    }

    if (params.rawAdmins.length === 0 || params.rawAdmins.length > 2) {
      return {
        ok: false,
        status: 400,
        error: "Validation failed",
        errors: { admins: "Provide 1 or 2 initial founder admin accounts" },
      };
    }

    const errors: Record<string, string> = {};
    const parsedAdmins: Array<{
      email: string;
      password: string;
      name: string;
      displayName: string;
    }> = [];
    const seenEmails = new Set<string>();

    params.rawAdmins.forEach((item, idx) => {
      const prefix = params.rawAdmins.length > 1 ? `admins.${idx}.` : "";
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
      return { ok: false, status: 400, error: "Validation failed", errors };
    }

    const createdUserIds: string[] = [];
    const createdProfiles: unknown[] = [];

    for (const admin of parsedAdmins) {
      const created = await params.store.createFounder(admin);
      if (created.error || !created.userId || !created.profile) {
        for (const uid of createdUserIds) {
          await params.store.deleteAuthUser(uid).catch(() => {});
        }
        return {
          ok: false,
          status: created.status ?? 400,
          error: created.error || "Failed to create admin account",
        };
      }
      createdUserIds.push(created.userId);
      createdProfiles.push(created.profile);
    }

    // Post-insert guard: if > 2 profiles somehow exist, roll back
    const postCount = await params.store.countProfiles();
    if ((postCount.count ?? 0) > 2) {
      for (const uid of createdUserIds) {
        await params.store.deleteAuthUser(uid).catch(() => {});
      }
      return {
        ok: false,
        status: 409,
        error: "Setup conflict: maximum founder limit exceeded",
      };
    }

    completed = true;
    if (params.store.completeBootstrap) {
      await params.store.completeBootstrap();
    }

    return { ok: true, status: 201, profiles: createdProfiles };
  } finally {
    if (dbClaimed && !completed && params.store.releaseBootstrap) {
      await params.store.releaseBootstrap().catch(() => {});
    }
    setupInProgress = false;
  }
}
