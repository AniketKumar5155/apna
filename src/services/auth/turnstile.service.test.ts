import assert from "node:assert/strict";
import { test } from "node:test";
import { verifySignupCaptcha } from "./turnstile.service.js";

test("Turnstile is optional in development but required in production", async () => {
  const previousMode = process.env.NODE_ENV;
  const previousSecret = process.env.TURNSTILE_SECRET_KEY;
  delete process.env.TURNSTILE_SECRET_KEY;
  try {
    process.env.NODE_ENV = "development";
    await assert.doesNotReject(() => verifySignupCaptcha(undefined));
    process.env.NODE_ENV = "production";
    await assert.rejects(() => verifySignupCaptcha(undefined), (error: unknown) => (error as { statusCode?: number }).statusCode === 503);
  } finally {
    if (previousMode === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousMode;
    if (previousSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY;
    else process.env.TURNSTILE_SECRET_KEY = previousSecret;
  }
});

test("Turnstile validates single-use tokens through Siteverify", async () => {
  const previousSecret = process.env.TURNSTILE_SECRET_KEY;
  const previousHostname = process.env.TURNSTILE_HOSTNAME;
  const previousFetch = globalThis.fetch;
  process.env.TURNSTILE_SECRET_KEY = "test-secret-placeholder";
  process.env.TURNSTILE_HOSTNAME = "portal.example.test";
  const submitted = { body: null as URLSearchParams | null };
  try {
    globalThis.fetch = (async (_input, init) => {
      submitted.body = init?.body as URLSearchParams;
      return new Response(JSON.stringify({ success: true, hostname: "portal.example.test" }), { status: 200 });
    }) as typeof fetch;
    await verifySignupCaptcha("single-use-test-token", "192.0.2.10");
    assert.equal(submitted.body?.get("response"), "single-use-test-token");
    assert.equal(submitted.body?.get("remoteip"), "192.0.2.10");

    globalThis.fetch = (async () => new Response(JSON.stringify({ success: false }), { status: 200 })) as typeof fetch;
    await assert.rejects(() => verifySignupCaptcha("rejected-token"), (error: unknown) => (error as { statusCode?: number }).statusCode === 400);
  } finally {
    globalThis.fetch = previousFetch;
    if (previousSecret === undefined) delete process.env.TURNSTILE_SECRET_KEY;
    else process.env.TURNSTILE_SECRET_KEY = previousSecret;
    if (previousHostname === undefined) delete process.env.TURNSTILE_HOSTNAME;
    else process.env.TURNSTILE_HOSTNAME = previousHostname;
  }
});
