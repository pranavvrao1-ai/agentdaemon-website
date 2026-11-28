// Checks every link in the built pages (out/index.html, out/about.html): in-page anchors must exist, files must
// be in out/, external URLs must answer. Run after `npm run build`:  npm run check-links
import { readFileSync, existsSync } from "node:fs";
import { join } from "node:path";

const pages = ["out/index.html", "out/about.html"];
const html = pages.map((f) => readFileSync(f, "utf8")).join("\n");
const homeIds = new Set([...readFileSync("out/index.html", "utf8").matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
const urls = new Set();
for (const m of html.matchAll(/\s(?:href|src|srcSet|srcset|content)="([^"]+)"/g)) {
  for (const part of m[1].split(",")) {
    const u = part.trim().split(/\s+/)[0];
    const isMeta = m[0].trimStart().startsWith("content");
    if (isMeta ? /^(https?:|\/)/.test(u) : /^(#|\/|https?:|mailto:)/.test(u)) urls.add(u);
  }
}

let bad = 0;
const report = (ok, u, note) => {
  if (!ok) bad++;
  console.log(`${ok ? "ok  " : "FAIL"}  ${u}${note ? "  — " + note : ""}`);
};

for (const u of [...urls].sort()) {
  if (u.startsWith("#")) report(u === "#" || ids.has(u.slice(1)), u, "anchor");
  else if (u.startsWith("mailto:")) report(/^mailto:[^@\s]+@[^@\s]+\.[a-z]+$/i.test(u), u);
  else if (u.startsWith("/#")) report(homeIds.has(u.slice(2)), u, "home anchor");
  else if (u.startsWith("/")) {
    const p = u.split("?")[0];
    report(existsSync(join("out", p)) || existsSync(join("out", p, "index.html")) || existsSync(join("out", p + ".html")), u, "file");
  } else if (u.startsWith("http")) {
    if (u.startsWith("https://agentdaemon.xyz")) { report(true, u, "own canonical URL, not fetched"); continue; }
    try {
      const res = await fetch(u, { method: "GET", redirect: "follow", signal: AbortSignal.timeout(20000) });
      report(res.status < 400 || res.status === 999 /* LinkedIn blocks bots */, u, String(res.status));
    } catch (e) {
      report(false, u, e.cause?.code || e.message);
    }
  }
}
console.log(bad ? `\n${bad} link(s) failed` : "\nall links ok");
process.exitCode = bad ? 1 : 0;
