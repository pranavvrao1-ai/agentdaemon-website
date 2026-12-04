// Test-only module resolution for Node's built-in test runner:
// maps the "@/..." alias to src/ and lets extensionless TypeScript imports resolve to .ts files.
// Used by `npm test` (node --import ./scripts/register-ts.mjs --test ...). Not used by Next.js.
import { existsSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function candidates(base) {
  return [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")];
}

export async function resolve(specifier, context, next) {
  let base = null;
  if (specifier.startsWith("@/")) base = path.join(root, "src", specifier.slice(2));
  else if ((specifier.startsWith("./") || specifier.startsWith("../")) && context.parentURL?.startsWith("file:")) {
    base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
  }
  if (base && !path.extname(base)) {
    const hit = candidates(base).find((f) => existsSync(f) && !f.endsWith(path.sep));
    if (hit && hit !== base) return next(pathToFileURL(hit).href, context);
  }
  if (base && specifier.startsWith("@/")) return next(pathToFileURL(base).href, context);
  return next(specifier, context);
}
