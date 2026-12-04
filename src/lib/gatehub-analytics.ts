const GATEHUB_ANALYTICS_PATHS = new Set([
  "/",
  "/curriculum",
  "/practice",
  "/tests",
  "/learn",
  "/notebook",
  "/lectures",
  "/study",
  "/library",
  "/records",
  "/guide",
  "/about",
]);

export function isGateHubAnalyticsPath(path: string): boolean {
  return GATEHUB_ANALYTICS_PATHS.has(path);
}

export function isGateHubSessionId(sessionId: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(sessionId);
}

/** Store only a referrer's origin, never its URL path, query, or fragment. */
export function sanitizeGateHubReferrer(value: string | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.origin === "https://samuel777822.github.io" ? null : url.origin;
  } catch {
    return null;
  }
}

export function sanitizeGateHubUtmSource(value: string | null): string | null {
  if (!value) return null;
  const cleaned = value.trim().toLowerCase();
  return /^[a-z0-9_-]{1,40}$/.test(cleaned) ? cleaned : null;
}
