import type { NextConfig } from "next";

const INCIDENT_AGENT_ORIGIN = "https://incidentagent.agentdaemon.xyz";

const PRODUCT_REDIRECT_PATHS = [
  "/how-it-works",
  "/features",
  "/pricing",
  "/docs",
  "/help",
  "/faq",
  "/changelog",
  "/privacy",
  "/privacy-policy",
  "/terms",
  "/contact",
  "/login",
  "/logout",
  "/signup",
  "/dashboard",
  "/projects",
  "/usage",
  "/billing",
  "/review",
  "/health",
  "/ingest",
  "/heartbeat",
];

const PRODUCT_WILDCARD_PREFIXES = [
  "/auth",
  "/dashboard",
  "/projects",
  "/usage",
  "/billing",
  "/profile",
  "/review",
  "/assets",
  "/webhooks",
];

const nextConfig: NextConfig = {
  trailingSlash: false,
  images: { unoptimized: true }, // images are pre-optimised (AVIF + WebP) in /public/images
  poweredByHeader: false,
  devIndicators: false,
  async redirects() {
    return [
      // GATE HUB is presented on the homepage; the earlier /gatehub draft page now points there.
      { source: "/gatehub", destination: "/#gatehub", permanent: false },
      ...PRODUCT_REDIRECT_PATHS.map((source) => ({
        source,
        destination: `${INCIDENT_AGENT_ORIGIN}${source}`,
        statusCode: 308,
      })),
      ...PRODUCT_WILDCARD_PREFIXES.map((prefix) => ({
        source: `${prefix}/:path*`,
        destination: `${INCIDENT_AGENT_ORIGIN}${prefix}/:path*`,
        statusCode: 308,
      })),
    ];
  },
};

export default nextConfig;
