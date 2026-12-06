import assert from "node:assert";
import test from "node:test";
import { HonoTester } from "../testing.ts";
import { routes } from "./money.ts";

const tester = new HonoTester(routes);

test("Deny access without correct Bearer token", async () => {
  const res = await tester.get({
    route: "/transactions",
    env: {
      getAPIAccessToken: async () => "secret",
    },
  });
  assert.strictEqual(res.status, 401);
});

test("Allow access with Bearer token", async () => {
  const res = await tester.get({
    route: "/transactions",
    init: {
      headers: { Authorization: "Bearer secret" },
    },
    env: {
      getAPIAccessToken: async () => "secret",
      fetchAllTransactions: async () => [],
    },
  });
  assert.strictEqual(res.status, 200);
});
