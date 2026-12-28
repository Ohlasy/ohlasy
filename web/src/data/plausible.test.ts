import assert from "node:assert/strict";
import test from "node:test";
import { customGoalTrackingClass } from "./plausible-client";

test("Create goal tracking class", () => {
  assert.equal(
    customGoalTrackingClass("Internal Link"),
    "plausible-event-name=Internal+Link",
  );
});
