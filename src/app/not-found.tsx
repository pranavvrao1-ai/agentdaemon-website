import type { Metadata } from "next";

export const metadata: Metadata = { title: "Page not found — Agent Daemon", robots: { index: false } };

export default function NotFound() {
  return (
    <main className="wrap notfound">
      <p className="eyebrow">404</p>
      <h1 className="h-lg">This page is not here.</h1>
      <p>
        Looking for a product? <a href="https://incidentagent.agentdaemon.xyz">Agent Daemon</a> and{" "}
        <a href="https://arbiter.agentdaemon.xyz">Arbiter</a> have their own sites. Or go back to the{" "}
        <a href="/">Agent Daemon home page</a>.
      </p>
    </main>
  );
}
