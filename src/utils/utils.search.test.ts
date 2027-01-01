import assert from "node:assert/strict";
import { test } from "node:test";
import { likeContains } from "./utils.search.js";

test("likeContains keeps substring matching but escapes LIKE wildcards", () => {
  assert.equal(likeContains("designer"), "%designer%");
  assert.equal(likeContains("100%_!"), "%100!%!_!!%");
});
