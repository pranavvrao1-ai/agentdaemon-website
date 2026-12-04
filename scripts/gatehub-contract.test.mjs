import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const originalTsLoader = require.extensions[".ts"];
require.extensions[".ts"] = (module, filename) => {
  const source = readFileSync(filename, "utf8");
  const compiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      esModuleInterop: true,
    },
    fileName: filename,
  }).outputText;
  module._compile(compiled, filename);
};

const products = require("../src/lib/products.ts");
const cors = require("../src/lib/cors.ts");
const analytics = require("../src/lib/gatehub-analytics.ts");
const { NextResponse } = require("next/server");

test("GateHub is a registered product with one exact production origin", () => {
  assert.equal(products.isProductSource("gatehub"), true);
  assert.equal(products.isProductSource("made-up-product"), false);
  assert.equal(products.PRODUCT_REGISTRY.gatehub.name, "GATE HUB");
  assert.equal(products.isOriginAllowed("https://samuel777822.github.io"), true);
  assert.equal(products.isOriginAllowed("https://samuel777822.github.io/GateHub/"), false);
});

test("GateHub origin determines product and production requires an origin", () => {
  const originalNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = "production";
  try {
    const gateHubRequest = new Request("https://agentdaemon.xyz/api", {
      headers: { origin: "https://samuel777822.github.io" },
    });
    assert.deepEqual(products.resolveProductSource(gateHubRequest, "agentdaemon"), {
      ok: true,
      product: "gatehub",
    });

    const noOriginRequest = new Request("https://agentdaemon.xyz/api");
    assert.equal(products.resolveProductSource(noOriginRequest, "gatehub").ok, false);
  } finally {
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = originalNodeEnv;
  }
});

test("GateHub analytics accepts coarse sections and privacy-safe metadata", () => {
  assert.equal(analytics.isGateHubAnalyticsPath("/"), true);
  assert.equal(analytics.isGateHubAnalyticsPath("/practice"), true);
  assert.equal(analytics.isGateHubAnalyticsPath("/practice/question-42"), false);
  assert.equal(analytics.isGateHubSessionId("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(analytics.isGateHubSessionId("student-42"), false);
  assert.equal(
    analytics.sanitizeGateHubReferrer("https://example.org/path?email=a%40b.com#detail"),
    "https://example.org",
  );
  assert.equal(
    analytics.sanitizeGateHubReferrer("https://samuel777822.github.io/GateHub/#practice"),
    null,
  );
  assert.equal(analytics.sanitizeGateHubUtmSource("Study_Group-1"), "study_group-1");
  assert.equal(analytics.sanitizeGateHubUtmSource("name@example.org"), null);
});

test("CORS preflight allows only the exact GitHub Pages origin", () => {
  const allowed = new Request("https://agentdaemon.xyz/api/analytics/collect", {
    method: "OPTIONS",
    headers: { origin: "https://samuel777822.github.io" },
  });
  const allowedResponse = cors.handleCorsOptions(allowed);
  assert.equal(allowedResponse.status, 204);
  assert.equal(allowedResponse.headers.get("access-control-allow-origin"), "https://samuel777822.github.io");
  assert.equal(allowedResponse.headers.get("access-control-allow-credentials"), null);

  const denied = new Request("https://agentdaemon.xyz/api/analytics/collect", {
    method: "OPTIONS",
    headers: { origin: "https://unlisted.example" },
  });
  const deniedResponse = cors.handleCorsOptions(denied);
  assert.equal(deniedResponse.status, 403);
  assert.equal(deniedResponse.headers.get("access-control-allow-origin"), null);
});

test("CORS headers also accompany error responses for GateHub", () => {
  const request = new Request("https://agentdaemon.xyz/api/conversations", {
    method: "POST",
    headers: { origin: "https://samuel777822.github.io" },
  });
  const response = cors.withCors(request, NextResponse.json({ error: "invalid" }, { status: 400 }));
  assert.equal(response.status, 400);
  assert.equal(response.headers.get("access-control-allow-origin"), "https://samuel777822.github.io");
});

if (originalTsLoader) require.extensions[".ts"] = originalTsLoader;
else delete require.extensions[".ts"];
