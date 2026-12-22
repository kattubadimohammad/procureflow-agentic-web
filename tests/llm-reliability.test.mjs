import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { LlmClient } from "../runtime/llm.js";
import { ProviderHttpError } from "../runtime/provider-http-error.js";

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/openai";
const OTARI_BASE = "https://api.otari.ai/api/v1";

function sseResponse(chunks, { model = "gemini-3.5-flash-lite" } = {}) {
  const encoder = new TextEncoder();
  const payload = chunks.map((choice) => `data: ${JSON.stringify({ model, choices: [choice] })}\n\n`).join("") + "data: [DONE]\n\n";
  return new Response(new ReadableStream({
    start(controller) {
      controller.enqueue(encoder.encode(payload));
      controller.close();
    },
  }), { status: 200, headers: { "Content-Type": "text/event-stream" } });
}

test("ProviderHttpError clearly distinguishes 503 capacity, 429 quota, and 401 invalid key while redacting secrets", () => {
  const secret = "TEST_FAKE_KEY_9999";
  const err503 = ProviderHttpError.fromReply(
    503,
    JSON.stringify([{ error: { message: `This model is currently experiencing high demand. ${secret}` } }]),
    GEMINI_BASE,
    secret,
  );
  assert.match(err503.message, /HTTP 503/);
  assert.match(err503.message, /not an invalid key/i);
  assert.match(err503.message, /gemini-3\.5-flash-lite/);
  assert.match(err503.message, /Local procurement assistant/);
  assert.ok(!err503.message.includes(secret));
  assert.ok(!err503.body.includes(secret));

  const err429 = ProviderHttpError.fromReply(429, "Quota exceeded", GEMINI_BASE, secret);
  assert.match(err429.message, /HTTP 429/);
  assert.match(err429.message, /rate or quota limit/i);

  const err401 = ProviderHttpError.fromReply(401, "Invalid API key", GEMINI_BASE, secret);
  assert.match(err401.message, /did not accept the key/i);
  assert.match(err401.message, /HTTP 401/);
});

test("Google AI Studio preset defaults to low-latency gemini-3.5-flash-lite", () => {
  const uiSource = readFileSync(resolve(repoRoot, "runtime/ui.js"), "utf8");
  assert.match(uiSource, /name:\s*"Google AI Studio"[\s\S]{0,220}model:\s*"gemini-3\.5-flash-lite"/);
});

test("LlmClient falls back from 503 gemini-3.8-flash to gemini-3.5-flash-lite and preserves tool calls and max_tokens", async () => {
  const originalFetch = globalThis.fetch;
  const calls = [];
  globalThis.fetch = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, auth: init.headers.Authorization, model: body.model, maxTokens: body.max_tokens });
    if (calls.length === 1) {
      return new Response(
        JSON.stringify([{ error: { message: "This model is currently experiencing high demand." } }]),
        { status: 503, headers: { "Content-Type": "application/json" } },
      );
    }
    return sseResponse([
      {
        delta: {
          tool_calls: [{ id: "call_1", index: 0, function: { name: "website_get_rfqs", arguments: '{"briefId":"BRF-001"}' } }],
        },
        finish_reason: "tool_calls",
      },
    ]);
  };
  try {
    const client = new LlmClient({ baseUrl: GEMINI_BASE, apiKey: "FAKE_KEY_FOR_UNIT_TEST", retryDelayMs: 0 });
    const result = await client.chat({
      model: "models/gemini-3.8-flash",
      messages: [{ role: "user", content: "Show RFQs for BRF-001" }],
      tools: [{ type: "function", function: { name: "website_get_rfqs", description: "List RFQs", parameters: { type: "object" } } }],
    });
    assert.equal(calls.length, 2);
    assert.equal(calls[0].model, "models/gemini-3.8-flash");
    assert.equal(calls[1].model, "gemini-3.5-flash-lite");
    assert.equal(calls[0].maxTokens, 512);
    assert.equal(calls[1].maxTokens, 512);
    assert.equal(calls[0].url, `${GEMINI_BASE}/chat/completions`);
    assert.equal(calls[1].url, `${GEMINI_BASE}/chat/completions`);
    assert.equal(result.toolCalls.length, 1);
    assert.equal(result.toolCalls[0].function.name, "website_get_rfqs");
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("LlmClient bounds retries to 3 total attempts on persistent 503 and keeps original 503 if fallback returns 404", async () => {
  const originalFetch = globalThis.fetch;
  let attempts = 0;
  globalThis.fetch = async () => {
    attempts += 1;
    if (attempts === 1) {
      return new Response(JSON.stringify([{ error: { message: "This model is currently experiencing high demand." } }]), { status: 503 });
    }
    if (attempts === 2) {
      return new Response(JSON.stringify([{ error: { message: "Model not found" } }]), { status: 404 });
    }
    return new Response("unexpected", { status: 500 });
  };
  try {
    const client = new LlmClient({ baseUrl: GEMINI_BASE, apiKey: "FAKE_KEY_FOR_UNIT_TEST", retryDelayMs: 0 });
    await assert.rejects(
      () => client.chat({ model: "models/gemini-3.8-flash", messages: [{ role: "user", content: "hi" }] }),
      (err) => err.status === 503 && /not an invalid key/i.test(err.message),
    );
    assert.equal(attempts, 2);

    attempts = 0;
    globalThis.fetch = async () => {
      attempts += 1;
      return new Response("busy", { status: 503 });
    };
    await assert.rejects(
      () => client.chat({ model: "models/gemini-3.8-flash", messages: [{ role: "user", content: "hi" }] }),
      (err) => err.status === 503,
    );
    assert.equal(attempts, 3);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("LlmClient does not retry 401/403 and does not apply Gemini fallbacks to non-Gemini routers", async () => {
  const originalFetch = globalThis.fetch;
  let attempts = 0;
  globalThis.fetch = async () => {
    attempts += 1;
    return new Response("unauthorized", { status: 401 });
  };
  try {
    const gemini = new LlmClient({ baseUrl: GEMINI_BASE, apiKey: "FAKE_KEY_FOR_UNIT_TEST", retryDelayMs: 0 });
    await assert.rejects(
      () => gemini.chat({ model: "gemini-3.5-flash-lite", messages: [{ role: "user", content: "hi" }] }),
      (err) => err.status === 401,
    );
    assert.equal(attempts, 1);

    attempts = 0;
    globalThis.fetch = async () => {
      attempts += 1;
      return new Response("overloaded", { status: 503 });
    };
    const otari = new LlmClient({ baseUrl: OTARI_BASE, apiKey: "FAKE_KEY_FOR_UNIT_TEST", retryDelayMs: 0 });
    await assert.rejects(
      () => otari.chat({ model: "google/gemini-3.5-flash-lite", messages: [{ role: "user", content: "hi" }] }),
      (err) => err.status === 503,
    );
    assert.equal(attempts, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("LlmClient aborts stalled requests at the per-attempt timeout instead of hanging", async () => {
  const originalFetch = globalThis.fetch;
  let attempts = 0;
  globalThis.fetch = (_url, init) => new Promise((_resolve, reject) => {
    attempts += 1;
    init.signal.addEventListener("abort", () => reject(init.signal.reason), { once: true });
  });
  try {
    const client = new LlmClient({
      baseUrl: GEMINI_BASE,
      apiKey: "FAKE_KEY_FOR_UNIT_TEST",
      requestTimeoutMs: 40,
      retryDelayMs: 0,
    });
    await assert.rejects(
      () => client.chat({ model: "gemini-3.5-flash-lite", messages: [{ role: "user", content: "hi" }] }),
      (err) => /took too long to respond/i.test(err.message) && /Local procurement assistant/.test(err.message),
    );
    assert.equal(attempts, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("LlmClient honors caller abort immediately without retrying", async () => {
  const originalFetch = globalThis.fetch;
  let attempts = 0;
  globalThis.fetch = (_url, init) => new Promise((_resolve, reject) => {
    attempts += 1;
    init.signal.addEventListener("abort", () => reject(init.signal.reason), { once: true });
  });
  try {
    const controller = new AbortController();
    setTimeout(() => controller.abort(new DOMException("Cancelled", "AbortError")), 15);
    const client = new LlmClient({
      baseUrl: GEMINI_BASE,
      apiKey: "FAKE_KEY_FOR_UNIT_TEST",
      requestTimeoutMs: 5000,
      retryDelayMs: 0,
    });
    await assert.rejects(
      () => client.chat({ model: "gemini-3.5-flash-lite", messages: [{ role: "user", content: "hi" }], signal: controller.signal }),
      (err) => err?.name === "AbortError",
    );
    assert.equal(attempts, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("LlmClient falls back from default gemini-3.5-flash-lite to gemini-3.1-flash-lite on 503 and excludes gemini-2.5-flash-lite", async () => {
  const originalFetch = globalThis.fetch;
  const modelsTried = [];
  globalThis.fetch = async (_url, init) => {
    const body = JSON.parse(init.body);
    modelsTried.push(body.model);
    if (modelsTried.length === 1) {
      return new Response(
        JSON.stringify([{ error: { message: "This model is currently experiencing high demand." } }]),
        { status: 503, headers: { "Content-Type": "application/json" } },
      );
    }
    return sseResponse([
      { delta: { content: "Found 3 synthetic RFQs (NOT_VERIFIED)." }, finish_reason: "stop" },
    ], { model: "gemini-3.1-flash-lite" });
  };
  try {
    const client = new LlmClient({ baseUrl: GEMINI_BASE, apiKey: "FAKE_KEY_FOR_UNIT_TEST", retryDelayMs: 0 });
    const result = await client.chat({
      model: "gemini-3.5-flash-lite",
      messages: [{ role: "user", content: "Show RFQs for BRF-001" }],
    });
    assert.deepEqual(modelsTried, ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]);
    assert.equal(result.model, "gemini-3.1-flash-lite");
    assert.match(result.content, /NOT_VERIFIED/);

    // Verify persistent 503 starting from default 3.5 stops after 3.1 (never calls gemini-2.5-flash-lite).
    modelsTried.length = 0;
    globalThis.fetch = async (_url, init) => {
      modelsTried.push(JSON.parse(init.body).model);
      return new Response("busy", { status: 503 });
    };
    await assert.rejects(
      () => client.chat({ model: "gemini-3.5-flash-lite", messages: [{ role: "user", content: "hi" }] }),
      (err) => err.status === 503,
    );
    assert.deepEqual(modelsTried, ["gemini-3.5-flash-lite", "gemini-3.1-flash-lite"]);
    assert.ok(!modelsTried.includes("gemini-2.5-flash-lite"));
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("LlmClient cancels during retry backoff without dispatching fallback attempt", async () => {
  const originalFetch = globalThis.fetch;
  let attempts = 0;
  const controller = new AbortController();
  globalThis.fetch = async () => {
    attempts += 1;
    setTimeout(() => controller.abort(new DOMException("User cancelled", "AbortError")), 15);
    return new Response("busy", { status: 503 });
  };
  try {
    const client = new LlmClient({
      baseUrl: GEMINI_BASE,
      apiKey: "FAKE_KEY_FOR_UNIT_TEST",
      retryDelayMs: 5000,
    });
    await assert.rejects(
      () => client.chat({ model: "gemini-3.5-flash-lite", messages: [{ role: "user", content: "hi" }], signal: controller.signal }),
      (err) => err?.name === "AbortError",
    );
    assert.equal(attempts, 1);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
