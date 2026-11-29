import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkDistributedRateLimit, checkRateLimit } from "../src/lib/rate-limit.ts";
import {
  isEmail,
  isNonEmptyString,
  isOneOf,
  isUuid,
  truncate,
} from "../src/lib/validation.ts";
import { buildSystemPrompt, ESCALATION_MESSAGE } from "../src/lib/ai/prompts.ts";

describe("validation helpers", () => {
  it("validates non-empty strings", () => {
    assert.equal(isNonEmptyString("hello"), true);
    assert.equal(isNonEmptyString("   "), false);
    assert.equal(isNonEmptyString(null), false);
  });

  it("validates UUIDs", () => {
    assert.equal(isUuid("550e8400-e29b-41d4-a716-446655440000"), true);
    assert.equal(isUuid("not-a-uuid"), false);
  });

  it("validates emails", () => {
    assert.equal(isEmail("founder@agentdaemon.xyz"), true);
    assert.equal(isEmail("bad-email"), false);
  });

  it("validates enum values and truncates", () => {
    assert.equal(isOneOf("ai", ["ai", "human"] as const), true);
    assert.equal(isOneOf("other", ["ai", "human"] as const), false);
    assert.equal(truncate("abcdef", 3), "abc");
  });
});

describe("rate limiter", () => {
  it("allows up to limit and blocks subsequent requests", () => {
    const key = `test-${Date.now()}`;
    for (let i = 0; i < 10; i++) {
      const res = checkRateLimit(key, 10, 60_000);
      assert.equal(res.allowed, true);
    }
    const blocked = checkRateLimit(key, 10, 60_000);
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.remaining, 0);
  });

  it("falls back to in-memory limiter when Upstash is unconfigured", async () => {
    delete process.env.UPSTASH_REDIS_REST_URL;
    delete process.env.UPSTASH_REDIS_REST_TOKEN;
    const key = `dist-fallback-${Date.now()}`;
    const first = await checkDistributedRateLimit(key, 2, 60_000);
    const second = await checkDistributedRateLimit(key, 2, 60_000);
    const third = await checkDistributedRateLimit(key, 2, 60_000);
    assert.equal(first.allowed, true);
    assert.equal(second.allowed, true);
    assert.equal(third.allowed, false);
  });

  it("uses atomic Upstash Redis response when configured and fails over on error", async () => {
    const origFetch = globalThis.fetch;
    process.env.UPSTASH_REDIS_REST_URL = "https://example.upstash.io";
    process.env.UPSTASH_REDIS_REST_TOKEN = "test-token";

    try {
      globalThis.fetch = async () =>
        new Response(JSON.stringify({ result: [11, 45000] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      const blocked = await checkDistributedRateLimit(`dist-redis-${Date.now()}`, 10, 60_000);
      assert.equal(blocked.allowed, false);
      assert.equal(blocked.resetInMs, 45000);

      // Simulate Redis outage -> fail over gracefully to in-memory limiter
      globalThis.fetch = async () => {
        throw new Error("ECONNREFUSED");
      };
      const failover = await checkDistributedRateLimit(`dist-outage-${Date.now()}`, 10, 60_000);
      assert.equal(failover.allowed, true);
    } finally {
      globalThis.fetch = origFetch;
      delete process.env.UPSTASH_REDIS_REST_URL;
      delete process.env.UPSTASH_REDIS_REST_TOKEN;
    }
  });
});

describe("AI prompts", () => {
  it("builds system prompt with grounded context and escalation message", () => {
    const prompt = buildSystemPrompt("Agent Daemon and Arbiter knowledge context");
    assert.match(prompt, /NEVER make up/i);
    assert.match(prompt, /Agent Daemon and Arbiter knowledge context/);
    assert.match(ESCALATION_MESSAGE, /connect you with a member of our team/i);
  });
});
