import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { Request, Response } from "express";
import { test } from "node:test";
import { authRateLimit } from "./auth.rate-limit.middleware.js";

const callLimiter = (handler: ReturnType<typeof authRateLimit>, ip: string, email: string) => {
  let error: unknown;
  const headers = new Map<string, string>();
  handler(
    { ip, body: { email }, socket: { remoteAddress: ip } } as unknown as Request,
    { setHeader: (name: string, value: string) => headers.set(name, value) } as unknown as Response,
    (nextError?: unknown) => { error = nextError; },
  );
  return { error, headers };
};

test("auth limiter caps requests per email across different IPs", () => {
  const limit = authRateLimit(`email-test-${randomUUID()}`, { windowMs: 60_000, perIp: 10, perEmail: 1 });
  assert.equal(callLimiter(limit, "192.0.2.1", "person@example.test").error, undefined);
  const blocked = callLimiter(limit, "192.0.2.2", "PERSON@example.test");
  assert.equal((blocked.error as { statusCode?: number }).statusCode, 429);
  assert.ok(Number(blocked.headers.get("Retry-After")) > 0);
});

test("auth limiter caps requests per IP across different email addresses", () => {
  const limit = authRateLimit(`ip-test-${randomUUID()}`, { windowMs: 60_000, perIp: 1, perEmail: 10 });
  assert.equal(callLimiter(limit, "192.0.2.3", "one@example.test").error, undefined);
  assert.equal((callLimiter(limit, "192.0.2.3", "two@example.test").error as { statusCode?: number }).statusCode, 429);
});
