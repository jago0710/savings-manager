import { test } from "node:test";
import assert from "node:assert/strict";
import { goalProgress } from "./goals.js";

test("goalProgress returns the percentage reached", () => {
  assert.equal(goalProgress(250, 1000), 25);
});

test("goalProgress is capped at 100 and floored at 0", () => {
  assert.equal(goalProgress(1500, 1000), 100);
  assert.equal(goalProgress(-50, 1000), 0);
});

test("goalProgress returns 0 when the target is missing or zero", () => {
  assert.equal(goalProgress(300, 0), 0);
  assert.equal(goalProgress(300, undefined), 0);
});
