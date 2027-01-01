import assert from "node:assert/strict";
import type { Request, Response } from "express";
import { test } from "node:test";
import { requireAdmin, requireEmployer, requireSeeker, requireSuperadmin } from "./auth.middleware.js";

const authorize = (handler: typeof requireAdmin, role: string) => {
  let error: unknown;
  let continued = false;
  handler(
    {} as Request,
    { locals: { authUser: { role } } } as unknown as Response,
    (nextError?: unknown) => { error = nextError; continued = nextError === undefined; },
  );
  return { error: error as { statusCode?: number } | undefined, continued };
};

test("admin routes allow admins and superadmins, and reject other roles", () => {
  assert.equal(authorize(requireAdmin, "admin").continued, true);
  assert.equal(authorize(requireAdmin, "superadmin").continued, true);
  assert.equal(authorize(requireAdmin, "employer").error?.statusCode, 403);
});

test("superadmin routes reject admins", () => {
  assert.equal(authorize(requireSuperadmin, "superadmin").continued, true);
  assert.equal(authorize(requireSuperadmin, "admin").error?.statusCode, 403);
});

test("seeker and employer route guards enforce their own roles", () => {
  assert.equal(authorize(requireSeeker, "seeker").continued, true);
  assert.equal(authorize(requireSeeker, "employer").error?.statusCode, 403);
  assert.equal(authorize(requireEmployer, "employer").continued, true);
  assert.equal(authorize(requireEmployer, "seeker").error?.statusCode, 403);
});
