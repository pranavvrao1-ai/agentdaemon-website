import type { Metadata } from "next";
import "@/styles/admin.css";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: "AgentDaemon Command Centre",
  description:
    "Private mobile support centre for AgentDaemon, Arbiter, and Incident Agent.",
  manifest: "/manifest.webmanifest",
  appleWebApp: {
    capable: true,
    title: "Command Centre",
    statusBarStyle: "black-translucent",
  },
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
