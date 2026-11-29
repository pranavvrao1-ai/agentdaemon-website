import type { NextConfig } from "next";

// Standard Next.js deployment with API routes and server-side rendering (Vercel).
const nextConfig: NextConfig = {
  trailingSlash: false,
  images: { unoptimized: true }, // images are pre-optimised (AVIF + WebP) in /public/images
  poweredByHeader: false,
  devIndicators: false,
};

export default nextConfig;
