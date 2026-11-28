import type { NextConfig } from "next";

// A fully static site: `next build` writes plain HTML, CSS and images to ./out,
// which any static host (Vercel, Netlify, Cloudflare Pages, Render static site) can serve.
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: false,
  images: { unoptimized: true }, // images are pre-optimised (AVIF + WebP) in /public/images
  poweredByHeader: false,
  devIndicators: false,
};

export default nextConfig;
