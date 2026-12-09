import assert from "node:assert";
import test, { suite } from "node:test";
import type { SavedInvoice } from "../fakturoid.ts";
import { HonoTester } from "../testing.ts";
import { routes } from "./money.ts";

const tester = new HonoTester(routes);

suite("Transaction list", () => {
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
      headers: {
        Authorization: "Bearer secret",
      },
      env: {
        getAPIAccessToken: async () => "secret",
        fetchAllTransactions: async () => [],
      },
    });
    assert.strictEqual(res.status, 200);
  });
});

suite("Paid invoice webhook", () => {
  test("Deny access without correct Bearer token", async () => {
    const res = await tester.postJson({
      route: "/invoice-paid",
      body: {},
      env: {
        getFakturoidWebhookSecret: async () => "secret",
      },
    });
    assert.strictEqual(res.status, 401);
  });

  test("Allow access with Bearer token", async () => {
    const res = await tester.postJson({
      route: "/invoice-paid",
      headers: {
        Authorization: "Bearer secret",
      },
      body: {
        webhook_id: 123,
        event_name: "invoice_paid",
        body: {
          invoice: {
            id: 1,
            subject_id: 456,
            tags: [],
            pdf_url: "https://foo.pdf",
            public_html_url: "https://foo",
            lines: [
              {
                name: "foo",
                unit_price: "100",
              },
            ],
          } as SavedInvoice,
          payment: {
            amount: "42",
          },
        },
      },
      env: {
        getFakturoidWebhookSecret: async () => "secret",
      },
    });
    assert.strictEqual(res.status, 200);
  });
});
