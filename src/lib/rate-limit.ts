/**
 * Simple in-memory sliding-window rate limiter.
 *
 * Not suitable for multi-instance deployments — swap for Redis-backed
 * rate limiting (e.g. @upstash/ratelimit) when scaling horizontally.
 */

type Entry = {
  timestamps: number[];
};

const store = new Map<string, Entry>();

// Clean up stale entries every 5 minutes
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

let cleanupTimer: ReturnType<typeof setInterval> | null = null;

function ensureCleanup() {
  if (cleanupTimer) return;
  cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [key, entry] of store) {
      // Remove keys with no recent activity
      if (entry.timestamps.length === 0 || entry.timestamps[entry.timestamps.length - 1] < now - 120_000) {
        store.delete(key);
      }
    }
  }, CLEANUP_INTERVAL_MS);
  // Allow the process to exit even if the timer is running
  if (cleanupTimer && typeof cleanupTimer === "object" && "unref" in cleanupTimer) {
    cleanupTimer.unref();
  }
}

export type RateLimitResult = {
  allowed: boolean;
  remaining: number;
  resetInMs: number;
};

/**
 * Check whether `key` is within the rate limit.
 *
 * @param key     Unique identifier (e.g. session token, IP)
 * @param limit   Maximum number of requests in the window
 * @param windowMs  Window duration in milliseconds (default: 60 000 = 1 min)
 */
export function checkRateLimit(
  key: string,
  limit: number,
  windowMs: number = 60_000,
): RateLimitResult {
  ensureCleanup();

  const now = Date.now();
  const windowStart = now - windowMs;

  let entry = store.get(key);
  if (!entry) {
    entry = { timestamps: [] };
    store.set(key, entry);
  }

  // Prune timestamps outside the window
  entry.timestamps = entry.timestamps.filter((t) => t > windowStart);

  if (entry.timestamps.length >= limit) {
    const oldestInWindow = entry.timestamps[0];
    return {
      allowed: false,
      remaining: 0,
      resetInMs: oldestInWindow + windowMs - now,
    };
  }

  entry.timestamps.push(now);

  return {
    allowed: true,
    remaining: limit - entry.timestamps.length,
    resetInMs: windowMs,
  };
}

// Atomic fixed-window counter: increments key, sets expiry on first hit, returns [count, pttl]
const REDIS_RATE_LIMIT_LUA = `
local current = redis.call("INCR", KEYS[1])
if current == 1 then
  redis.call("PEXPIRE", KEYS[1], ARGV[1])
end
local ttl = redis.call("PTTL", KEYS[1])
if ttl < 0 then
  redis.call("PEXPIRE", KEYS[1], ARGV[1])
  ttl = tonumber(ARGV[1])
end
return {current, ttl}
`.trim();

let warnedMissingRedis = false;

/**
 * Persistent distributed rate limiter backed by Upstash Redis REST API.
 *
 * Fallback policy:
 * - If `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` are not configured,
 *   falls back to the in-memory sliding-window limiter (`checkRateLimit`).
 * - If Upstash Redis is unreachable or returns an error, fails over gracefully
 *   to `checkRateLimit` so transient Redis outages do not break public endpoints.
 */
export async function checkDistributedRateLimit(
  key: string,
  limit: number,
  windowMs: number = 60_000,
): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (!url || !token) {
    if (process.env.NODE_ENV === "production" && !warnedMissingRedis) {
      warnedMissingRedis = true;
      console.warn(
        "[rate-limit] UPSTASH_REDIS_REST_URL/TOKEN not set; falling back to in-memory rate limiter.",
      );
    }
    return checkRateLimit(key, limit, windowMs);
  }

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([
        "EVAL",
        REDIS_RATE_LIMIT_LUA,
        "1",
        `rl:${key}`,
        String(windowMs),
      ]),
      signal: AbortSignal.timeout(3000),
      cache: "no-store",
    });

    if (!res.ok) {
      console.error(`[rate-limit] Upstash HTTP ${res.status}; using in-memory fallback.`);
      return checkRateLimit(key, limit, windowMs);
    }

    const data = (await res.json()) as { result?: [number, number]; error?: string };
    if (data.error || !Array.isArray(data.result) || data.result.length < 2) {
      console.error("[rate-limit] Invalid Upstash response; using in-memory fallback.", data.error);
      return checkRateLimit(key, limit, windowMs);
    }

    const [current, ttlMs] = data.result;
    const resetInMs = ttlMs > 0 ? ttlMs : windowMs;

    if (current > limit) {
      return {
        allowed: false,
        remaining: 0,
        resetInMs,
      };
    }

    return {
      allowed: true,
      remaining: Math.max(0, limit - current),
      resetInMs,
    };
  } catch (err) {
    console.error("[rate-limit] Upstash unreachable; using in-memory fallback:", err);
    return checkRateLimit(key, limit, windowMs);
  }
}

/**
 * Convenience: returns a 429 JSON response when rate-limited.
 */
export function rateLimitResponse(result: RateLimitResult) {
  return new Response(
    JSON.stringify({
      error: "Too many requests",
      retryAfterMs: result.resetInMs,
    }),
    {
      status: 429,
      headers: {
        "Content-Type": "application/json",
        "Retry-After": String(Math.ceil(result.resetInMs / 1000)),
      },
    },
  );
}
