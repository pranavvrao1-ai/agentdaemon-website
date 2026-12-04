import type { MetadataRoute } from "next";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-11-28");
  return [
    { url: "https://agentdaemon.xyz/", lastModified, changeFrequency: "monthly", priority: 1 },
    { url: "https://agentdaemon.xyz/gatehub", lastModified, changeFrequency: "monthly", priority: 0.8 },
    { url: "https://agentdaemon.xyz/about", lastModified, changeFrequency: "yearly", priority: 0.6 },
  ];
}
