/**
 * Configurable product registry and server-side origin validation.
 *
 * Ensures every conversation is tagged with a verified `ProductSource`
 * (`agentdaemon` | `arbiter` | `incident-agent` | `gatehub`) rather than trusting
 * arbitrary client-supplied strings.
 */

export type ProductSource = "agentdaemon" | "arbiter" | "incident-agent" | "gatehub";

export type ProductDefinition = {
  id: ProductSource;
  name: string;
  shortName: string;
  domain: string;
  accent: string;
  allowedOrigins: string[];
  probeUrl?: string;
};

export const PRODUCT_REGISTRY: Record<ProductSource, ProductDefinition> = {
  agentdaemon: {
    id: "agentdaemon",
    name: "AgentDaemon",
    shortName: "AgentDaemon",
    domain: "agentdaemon.xyz",
    accent: "#c9a15a",
    allowedOrigins: [
      "https://agentdaemon.xyz",
      "https://www.agentdaemon.xyz",
    ],
  },
  arbiter: {
    id: "arbiter",
    name: "Arbiter",
    shortName: "Arbiter",
    domain: "arbiter.agentdaemon.xyz",
    accent: "#b4545a",
    allowedOrigins: [
      "https://arbiter.agentdaemon.xyz",
      "https://arbiter-3jz4.onrender.com",
    ],
  },
  "incident-agent": {
    id: "incident-agent",
    name: "Incident Agent",
    shortName: "Incident Agent",
    domain: "incidentagent.agentdaemon.xyz",
    accent: "#d9252f",
    allowedOrigins: [
      "https://incidentagent.agentdaemon.xyz",
      "https://incident-agent-portal.onrender.com",
    ],
  },
  gatehub: {
    id: "gatehub",
    name: "GATE HUB",
    shortName: "GATE HUB",
    domain: "samuel777822.github.io",
    accent: "#b8794b",
    allowedOrigins: ["https://samuel777822.github.io"],
    probeUrl: "https://samuel777822.github.io/GateHub/",
  },
};

export const ALL_PRODUCT_SOURCES: ProductSource[] = [
  "agentdaemon",
  "arbiter",
  "incident-agent",
  "gatehub",
];

export function isProductSource(value: unknown): value is ProductSource {
  return (
    typeof value === "string" &&
    (ALL_PRODUCT_SOURCES as string[]).includes(value)
  );
}

/** Returns all allowed origins including env overrides and localhost in dev. */
export function getAllowedOrigins(): string[] {
  const origins = new Set<string>();
  for (const prod of Object.values(PRODUCT_REGISTRY)) {
    for (const o of prod.allowedOrigins) origins.add(o);
  }

  const extra = process.env.SUPPORT_ALLOWED_ORIGINS;
  if (extra) {
    for (const item of extra.split(",")) {
      const trimmed = item.trim().replace(/\/+$/, "");
      if (trimmed) origins.add(trimmed);
    }
  }

  if (process.env.NEXT_PUBLIC_SITE_URL) {
    origins.add(process.env.NEXT_PUBLIC_SITE_URL.trim().replace(/\/+$/, ""));
  }

  if (process.env.NODE_ENV !== "production") {
    origins.add("http://localhost:3000");
    origins.add("http://localhost:5173");
    origins.add("http://localhost:5000");
    origins.add("http://localhost:8000");
    origins.add("http://localhost:8080");
    origins.add("http://127.0.0.1:3000");
    origins.add("http://127.0.0.1:5173");
    origins.add("http://127.0.0.1:5000");
    origins.add("http://127.0.0.1:8000");
    origins.add("http://127.0.0.1:8080");
  }

  return Array.from(origins);
}

export function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return false;
  const normalized = origin.trim().replace(/\/+$/, "");
  return getAllowedOrigins().includes(normalized);
}

/**
 * Determine the authoritative `ProductSource` for an incoming request.
 *
 * - If the request comes from an explicit product origin, that product always wins.
 *   A client cannot label a GateHub request as another product.
 * - A mapped production origin determines the product. Only explicitly allowlisted
 *   development or configured origins may use a validated requested product.
 * - Rejects unknown external origins in production.
 */
export function resolveProductSource(
  request: Request,
  requestedProduct?: unknown,
): { ok: true; product: ProductSource } | { ok: false; error: string } {
  const originHeader = request.headers.get("origin");
  const refererHeader = request.headers.get("referer");

  let callerOrigin: string | null = originHeader
    ? originHeader.trim().replace(/\/+$/, "")
    : null;

  if (!callerOrigin && refererHeader) {
    try {
      callerOrigin = new URL(refererHeader).origin;
    } catch {
      callerOrigin = null;
    }
  }

  // Direct origin-to-product mapping for external product sites
  if (callerOrigin) {
    for (const prod of Object.values(PRODUCT_REGISTRY)) {
      if (prod.allowedOrigins.includes(callerOrigin)) {
        return { ok: true, product: prod.id };
      }
    }

    if (!isOriginAllowed(callerOrigin)) {
      return { ok: false, error: `Origin not allowed: ${callerOrigin}` };
    }
  } else if (process.env.NODE_ENV === "production") {
    return { ok: false, error: "Origin or referer is required" };
  }

  // Same-origin (agentdaemon.xyz) or dev localhost
  if (isProductSource(requestedProduct)) {
    return { ok: true, product: requestedProduct };
  }

  return { ok: true, product: "agentdaemon" };
}
