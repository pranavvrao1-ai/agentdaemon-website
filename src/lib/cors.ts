import { NextRequest, NextResponse } from "next/server";
import { isOriginAllowed } from "./products";

const ALLOW_METHODS = "GET, POST, PATCH, DELETE, OPTIONS";
const ALLOW_HEADERS = "Content-Type, Authorization, x-session-token";

/**
 * Build CORS headers for an allowlisted origin.
 * Never returns `*` so unauthorized origins cannot read responses.
 */
export function getCorsHeaders(request: NextRequest): Record<string, string> {
  const origin = request.headers.get("origin")?.trim().replace(/\/+$/, "") ?? null;
  if (!origin || !isOriginAllowed(origin)) {
    return { Vary: "Origin" };
  }

  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Methods": ALLOW_METHODS,
    "Access-Control-Allow-Headers": ALLOW_HEADERS,
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
}

/** Attach allowlisted CORS headers to a NextResponse. */
export function withCors(
  request: NextRequest,
  response: NextResponse,
): NextResponse {
  const headers = getCorsHeaders(request);
  for (const [k, v] of Object.entries(headers)) {
    response.headers.set(k, v);
  }
  return response;
}

/** Standard OPTIONS preflight handler for cross-origin widget endpoints. */
export function handleCorsOptions(request: NextRequest): NextResponse {
  const origin = request.headers.get("origin")?.trim().replace(/\/+$/, "") ?? null;
  if (origin && !isOriginAllowed(origin)) {
    return new NextResponse(null, { status: 403 });
  }
  return new NextResponse(null, {
    status: 204,
    headers: getCorsHeaders(request),
  });
}
