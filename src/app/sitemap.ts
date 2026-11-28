import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [{ url: "https://agentdaemon.xyz/", lastModified: new Date("2026-11-28"), changeFrequency: "monthly", priority: 1 }];
}
