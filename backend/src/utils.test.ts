import assert from "node:assert/strict";
import test from "node:test";
import { authTokensMatch } from "./utils.ts";

test("Auth token comparison", () => {
  const patterns: [string | undefined, string | undefined, boolean][] = [
    [undefined, undefined, false],
    [undefined, "", false],
    ["", undefined, false],
    ["", "", false],
    ["foo", "", false],
    ["foo", "foo", true],
  ];
  patterns.forEach(([a, b, result]) => {
    assert.equal(authTokensMatch(a, b), result);
  });
});
