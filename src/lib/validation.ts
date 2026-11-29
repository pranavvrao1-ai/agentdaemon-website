/**
 * Input validation helpers for API routes.
 */

/** Checks that `value` is a non-empty trimmed string. */
export function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

/** Checks that `value` looks like a UUID v4. */
export function isUuid(value: unknown): value is string {
  return (
    typeof value === "string" &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value)
  );
}

/** Checks that `value` is one of the allowed values. */
export function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === "string" && (allowed as readonly string[]).includes(value);
}

/** Checks that `value` is a valid email format. */
export function isEmail(value: unknown): value is string {
  return typeof value === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

/** Caps a string to maxLength, returning the truncated version. */
export function truncate(value: string, maxLength: number): string {
  return value.length > maxLength ? value.slice(0, maxLength) : value;
}

/**
 * Validate and parse JSON body from a Request.
 * Returns `null` if the body is not valid JSON.
 */
export async function parseJsonBody<T = Record<string, unknown>>(
  request: Request,
): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}

/**
 * Build a 400 Bad Request JSON response with field-level errors.
 */
export function validationError(errors: Record<string, string>) {
  return new Response(JSON.stringify({ error: "Validation failed", errors }), {
    status: 400,
    headers: { "Content-Type": "application/json" },
  });
}
