import assert from "node:assert";
import test from "node:test";
import { customGoalTrackingClass } from "./plausible-client";

test("Create goal tracking class", () => {
  assert.strictEqual(
    customGoalTrackingClass("Internal Link"),
    "plausible-event-name=Internal+Link",
  );
});
