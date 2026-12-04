import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { checkDistributedRateLimit, checkRateLimit } from "../src/lib/rate-limit.ts";
import { isOriginAllowed, resolveProductSource } from "../src/lib/products.ts";
import { runInitialSetup, verifySetupSecret, type SetupStoreAdapter } from "../src/lib/setup-bootstrap.ts";
import { DEFAULT_GEMINI_MODEL, GoogleAIError, GoogleProvider } from "../src/lib/ai/google.ts";
import {
  isEmail,
  isNonEmptyString,
  isOneOf,
  isUuid,
  truncate,
} from "../src/lib/validation.ts";
import { buildSystemPrompt, ESCALATION_MESSAGE } from "../src/lib/ai/prompts.ts";
import { buildNotificationPayload, dispatchPushNotifications } from "../src/lib/push.ts";
import {
  fingerprintEndpoint,
  isReceiptStage,
  signDeliveryReceiptToken,
  verifyDeliveryReceiptToken,
} from "../src/lib/push-receipt.ts";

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

describe("multi-product origin & source validation", () => {
  it("maps arbiter origin to arbiter even if client spoofs product", () => {
    const req = new Request("https://agentdaemon.xyz/api/conversations", {
      headers: { origin: "https://arbiter.agentdaemon.xyz" },
    });
    const res = resolveProductSource(req, "incident-agent");
    assert.equal(res.ok, true);
    if (res.ok) assert.equal(res.product, "arbiter");
  });

  it("maps incident-agent origin to incident-agent", () => {
    const req = new Request("https://agentdaemon.xyz/api/conversations", {
      headers: { origin: "https://incidentagent.agentdaemon.xyz" },
    });
    const res = resolveProductSource(req, "agentdaemon");
    assert.equal(res.ok, true);
    if (res.ok) assert.equal(res.product, "incident-agent");
  });

  it("rejects untrusted external origins", () => {
    const req = new Request("https://agentdaemon.xyz/api/conversations", {
      headers: { origin: "https://evil-phishing.example.com" },
    });
    const res = resolveProductSource(req, "agentdaemon");
    assert.equal(res.ok, false);
    assert.equal(isOriginAllowed("https://evil-phishing.example.com"), false);
  });
});

describe("initial founder setup bootstrap", () => {
  const VALID_SECRET = "test-bootstrap-secret-32chars-min";
  const twoFounders = [
    { name: "Abhay Samuel H", email: "abhay@agentdaemon.xyz", password: "StrongPassword123!" },
    { name: "Pranav V Rao", email: "pranav@agentdaemon.xyz", password: "StrongPassword456!" },
  ];

  function createMockStore(initialCount = 0, delayMs = 0): {
    store: SetupStoreAdapter;
    getProfiles: () => unknown[];
  } {
    const profiles: unknown[] = Array.from({ length: initialCount }, (_, i) => ({ id: `existing-${i}` }));
    return {
      getProfiles: () => profiles,
      store: {
        countProfiles: async () => ({ count: profiles.length, error: null }),
        createFounder: async (input) => {
          if (delayMs > 0) await new Promise((r) => setTimeout(r, delayMs));
          const id = `user-${profiles.length + 1}`;
          const profile = { id, ...input, role: "admin" };
          profiles.push(profile);
          return { userId: id, profile };
        },
        deleteAuthUser: async (userId) => {
          const idx = profiles.findIndex((p) => (p as { id: string }).id === userId);
          if (idx >= 0) profiles.splice(idx, 1);
        },
      },
    };
  }

  it("rejects missing bootstrap secret", async () => {
    const { store } = createMockStore(0);
    assert.equal(verifySetupSecret(undefined, VALID_SECRET), false);
    const res = await runInitialSetup({
      providedSecret: "",
      configuredSecret: VALID_SECRET,
      rawAdmins: twoFounders,
      store,
    });
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.status, 403);
  });

  it("rejects incorrect bootstrap secret", async () => {
    const { store } = createMockStore(0);
    assert.equal(verifySetupSecret("wrong-secret-value-1234567890", VALID_SECRET), false);
    const res = await runInitialSetup({
      providedSecret: "wrong-secret-value-1234567890",
      configuredSecret: VALID_SECRET,
      rawAdmins: twoFounders,
      store,
    });
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.status, 403);
  });

  it("allows setup with correct secret when no admins exist", async () => {
    const { store, getProfiles } = createMockStore(0);
    const res = await runInitialSetup({
      providedSecret: VALID_SECRET,
      configuredSecret: VALID_SECRET,
      rawAdmins: twoFounders,
      store,
    });
    assert.equal(res.ok, true);
    assert.equal(res.status, 201);
    assert.equal(getProfiles().length, 2);
  });

  it("permanently rejects repeated setup after bootstrap", async () => {
    const { store } = createMockStore(2);
    const res = await runInitialSetup({
      providedSecret: VALID_SECRET,
      configuredSecret: VALID_SECRET,
      rawAdmins: twoFounders,
      store,
    });
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.status, 403);
  });

  it("prevents concurrent setup requests from creating more than two founders", async () => {
    const { store, getProfiles } = createMockStore(0, 40);
    const [r1, r2] = await Promise.all([
      runInitialSetup({
        providedSecret: VALID_SECRET,
        configuredSecret: VALID_SECRET,
        rawAdmins: twoFounders,
        store,
      }),
      runInitialSetup({
        providedSecret: VALID_SECRET,
        configuredSecret: VALID_SECRET,
        rawAdmins: twoFounders,
        store,
      }),
    ]);

    const successes = [r1, r2].filter((r) => r.ok);
    const failures = [r1, r2].filter((r) => !r.ok);
    assert.equal(successes.length, 1);
    assert.equal(failures.length, 1);
    if (!failures[0].ok) assert.equal(failures[0].status, 409);
    assert.equal(getProfiles().length, 2);
  });

  it("rejects attempts to create more than two founders", async () => {
    const { store } = createMockStore(0);
    const res = await runInitialSetup({
      providedSecret: VALID_SECRET,
      configuredSecret: VALID_SECRET,
      rawAdmins: [
        ...twoFounders,
        { name: "Extra Admin", email: "extra@agentdaemon.xyz", password: "StrongPassword789!" },
      ],
      store,
    });
    assert.equal(res.ok, false);
    if (!res.ok) assert.equal(res.status, 400);
  });

  it("blocks cross-instance concurrent setup via atomic DB claim and rolls back + releases lock on partial failure", async () => {
    let released = false;
    const deletedUsers: string[] = [];
    const createdUsers: string[] = [];

    // 1) Simulate another instance holding the DB lock
    const blockedRes = await runInitialSetup({
      providedSecret: VALID_SECRET,
      configuredSecret: VALID_SECRET,
      rawAdmins: twoFounders,
      store: {
        claimBootstrap: async () => "in_progress",
        countProfiles: async () => ({ count: 0, error: null }),
        createFounder: async () => ({}),
        deleteAuthUser: async () => {},
      },
    });
    assert.equal(blockedRes.ok, false);
    if (!blockedRes.ok) assert.equal(blockedRes.status, 409);

    // 2) Simulate second founder creation failing after first succeeded -> must deleteAuthUser(first) and releaseBootstrap()
    let callNum = 0;
    const partialFailRes = await runInitialSetup({
      providedSecret: VALID_SECRET,
      configuredSecret: VALID_SECRET,
      rawAdmins: twoFounders,
      store: {
        claimBootstrap: async () => "claimed",
        releaseBootstrap: async () => {
          released = true;
        },
        countProfiles: async () => ({ count: 0, error: null }),
        createFounder: async (input) => {
          callNum += 1;
          if (callNum === 1) {
            createdUsers.push("uid-1");
            return { userId: "uid-1", profile: { id: "uid-1", email: input.email } };
          }
          return { error: "DB error on second founder", status: 500 };
        },
        deleteAuthUser: async (uid) => {
          deletedUsers.push(uid);
        },
      },
    });
    assert.equal(partialFailRes.ok, false);
    assert.deepEqual(deletedUsers, ["uid-1"]);
    assert.equal(released, true);
  });
});

describe("Google Gemini AI provider", () => {
  it("sends systemInstruction and conversation history to gemini-2.5-flash-lite and returns usage", async () => {
    delete process.env.AI_MODEL;
    let capturedParams: Record<string, unknown> | null = null;

    const provider = new GoogleProvider({
      models: {
        generateContent: async (params) => {
          capturedParams = params as unknown as Record<string, unknown>;
          return {
            text: "Agent Daemon is a push guard and fix engine.",
            usageMetadata: {
              promptTokenCount: 120,
              candidatesTokenCount: 14,
              totalTokenCount: 134,
            },
          };
        },
      },
    });

    const result = await provider.generateResponse(
      [
        { role: "system", content: "You are AgentDaemon assistant." },
        { role: "user", content: "Hi" },
        { role: "assistant", content: "Hello!" },
        { role: "user", content: "What is AgentDaemon?" },
      ],
      { model: "gpt-4o-mini" }, // stale DB value must be ignored for Gemini
    );

    assert.equal(result.content, "Agent Daemon is a push guard and fix engine.");
    assert.equal(result.usage?.totalTokens, 134);
    assert.equal((capturedParams as { model?: string } | null)?.model, DEFAULT_GEMINI_MODEL);
    assert.equal(
      (capturedParams as { config?: { systemInstruction?: string } } | null)?.config?.systemInstruction,
      "You are AgentDaemon assistant.",
    );
    const contents = (capturedParams as { contents?: Array<{ role: string }> } | null)?.contents ?? [];
    assert.deepEqual(
      contents.map((c) => c.role),
      ["user", "model", "user"],
    );
  });

  it("classifies rate limits, quota exhaustion, unavailable models, and network failures safely", async () => {
    const rateLimitProvider = new GoogleProvider({
      models: {
        generateContent: async () => {
          const err = new Error("RESOURCE_EXHAUSTED rate limit") as Error & { status?: number };
          err.status = 429;
          throw err;
        },
      },
    });
    await assert.rejects(
      () => rateLimitProvider.generateResponse([{ role: "user", content: "hi" }]),
      (e: unknown) => e instanceof GoogleAIError && e.code === "rate_limit",
    );

    const quotaProvider = new GoogleProvider({
      models: {
        generateContent: async () => {
          const err = new Error("RESOURCE_EXHAUSTED: quota exceeded, limit: 0") as Error & { status?: number };
          err.status = 429;
          throw err;
        },
      },
    });
    await assert.rejects(
      () => quotaProvider.generateResponse([{ role: "user", content: "hi" }]),
      (e: unknown) => e instanceof GoogleAIError && e.code === "quota_exhausted",
    );

    const modelUnavailableProvider = new GoogleProvider({
      models: {
        generateContent: async () => {
          const err = new Error("Model not found") as Error & { status?: number };
          err.status = 404;
          throw err;
        },
      },
    });
    await assert.rejects(
      () => modelUnavailableProvider.generateResponse([{ role: "user", content: "hi" }]),
      (e: unknown) => e instanceof GoogleAIError && e.code === "model_unavailable",
    );

    const networkProvider = new GoogleProvider({
      models: {
        generateContent: async () => {
          throw new Error("fetch failed: ECONNREFUSED key=super-secret-key");
        },
      },
    });
    await assert.rejects(
      () => networkProvider.generateResponse([{ role: "user", content: "hi" }]),
      (e: unknown) =>
        e instanceof GoogleAIError &&
        e.code === "network_error" &&
        !e.message.includes("super-secret-key"),
    );
  });
});

describe("Web Push notification payload & deduplication", () => {
  it("formats product-specific WhatsApp-style titles, previews, tags, and deep links", () => {
    const arbiterRaw = buildNotificationPayload({
      conversationId: "conv-123",
      productSource: "arbiter",
      eventType: "new_message",
      visitorName: "Rohan",
      preview: "How do judges score projects?",
      eventId: "evt-1",
    });
    const arbiter = JSON.parse(arbiterRaw);
    assert.equal(arbiter.title, "Arbiter — New visitor message");
    assert.ok(arbiter.body.includes("Visitor: Rohan"));
    assert.ok(arbiter.body.includes("How do judges score projects?"));
    assert.equal(arbiter.tag, "conv-conv-123");
    assert.equal(arbiter.url, "/admin/conversations?id=conv-123");

    const incidentRaw = buildNotificationPayload({
      conversationId: "conv-456",
      productSource: "incident-agent",
      eventType: "human_request",
      visitorName: "Ananya",
      preview: "Need human help with Push Guard",
    });
    const incident = JSON.parse(incidentRaw);
    assert.equal(incident.title, "Incident Agent — Human support requested");
    assert.equal(incident.tag, "conv-conv-456");
    assert.equal(incident.url, "/admin/conversations?id=conv-456");
  });

  it("deduplicates repeated eventIds before dispatching", async () => {
    const prevPub = process.env.VAPID_PUBLIC_KEY;
    const prevPriv = process.env.VAPID_PRIVATE_KEY;
    delete process.env.VAPID_PUBLIC_KEY;
    delete process.env.VAPID_PRIVATE_KEY;

    const first = await dispatchPushNotifications({
      conversationId: "conv-dedup",
      productSource: "agentdaemon",
      eventType: "new_message",
      eventId: "dedup-event-1",
    });
    assert.equal(first.skipped, true);
    assert.equal(first.reason, "missing_vapid_config");

    const second = await dispatchPushNotifications({
      conversationId: "conv-dedup",
      productSource: "agentdaemon",
      eventType: "new_message",
      eventId: "dedup-event-1",
    });
    assert.equal(second.skipped, true);
    assert.equal(second.reason, "duplicate_event");

    if (prevPub !== undefined) process.env.VAPID_PUBLIC_KEY = prevPub;
    if (prevPriv !== undefined) process.env.VAPID_PRIVATE_KEY = prevPriv;
  });

  it("signs and verifies delivery receipt tokens and endpoint fingerprints", () => {
    const id = "11111111-1111-4111-8111-111111111111";
    const token = signDeliveryReceiptToken(id);
    assert.equal(verifyDeliveryReceiptToken(id, token), true);
    assert.equal(verifyDeliveryReceiptToken(id, "tampered"), false);
    assert.equal(verifyDeliveryReceiptToken("22222222-2222-4222-8222-222222222222", token), false);

    const fp = fingerprintEndpoint("https://fcm.googleapis.com/fcm/send/abc123");
    assert.equal(fp.length, 12);
    assert.equal(isReceiptStage("PUSH_EVENT_RECEIVED"), true);
    assert.equal(isReceiptStage("INVALID_STAGE"), false);

    const minimal = JSON.parse(
      buildNotificationPayload({
        conversationId: "00000000-0000-0000-0000-000000000000",
        productSource: "agentdaemon",
        eventType: "new_message",
        deliveryId: id,
        receiptToken: token,
        minimal: true,
      }),
    );
    assert.equal(minimal.title, "AgentDaemon Test");
    assert.equal(minimal.minimal, true);
    assert.equal(minimal.deliveryId, id);
  });
});
