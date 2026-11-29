import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/admin",
    name: "AgentDaemon Command Centre",
    short_name: "Command Centre",
    description:
      "Private mobile support centre for AgentDaemon, Arbiter, and Incident Agent.",
    start_url: "/admin/conversations",
    scope: "/admin",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#09070c",
    theme_color: "#09070c",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-32.png",
        sizes: "32x32",
        type: "image/png",
      },
    ],
  };
}
