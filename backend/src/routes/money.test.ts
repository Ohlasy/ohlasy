import assert from "node:assert";
import test, { suite } from "node:test";
import type { SavedInvoice } from "@ohlasy/core/fakturoid";
import { HonoTester } from "../testing.ts";
import { paidInvoiceWebhookPayloadSchema, routes } from "./money.ts";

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
            number: "123",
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
        sendSlackMessage: async (channel, msg) => {
          assert.strictEqual(channel, "C08S7L477TP");
          assert.strictEqual(
            msg,
            "💰 Faktura <https://foo|123> úspěšně zaplacena!",
          );
        },
      },
    });
    assert.strictEqual(res.status, 200);
  });
});

test("Parse webhook payload", () => {
  const parsed = paidInvoiceWebhookPayloadSchema.safeParse(samplePayload);
  assert.ok(parsed.success);
});

const samplePayload = {
  webhook_id: 5,
  event_name: "invoice_paid",
  created_at: "2024-06-13T14:06:20.924+02:00",
  body: {
    invoice: {
      id: 93,
      subject_id: 12,
      custom_id: null,
      document_type: "invoice",
      lines: [
        {
          id: 209,
          name: "Magic mouse",
          quantity: "5.0",
          unit_name: "myš",
          unit_price: "2000.0",
          vat_rate: 21,
          unit_price_without_vat: "2000.0",
          unit_price_with_vat: "2420.0",
          total_price_without_vat: "10000.0",
          total_vat: "2100.0",
          native_total_price_without_vat: "10000.0",
          native_total_vat: "2100.0",
          inventory: null,
        },
      ],
      vat_rates_summary: [
        {
          vat_rate: 21,
          base: "10000.0",
          vat: "2100.0",
          currency: "CZK",
          native_base: "10000.0",
          native_vat: "2100.0",
          native_currency: "CZK",
        },
      ],
      paid_advances: [],
      payments: [
        {
          id: 785,
          paid_on: "2024-06-13",
          currency: "CZK",
          amount: "12100.0",
          native_amount: "12100.0",
          variable_symbol: "20240056",
          bank_account_id: 21,
          tax_document_id: null,
          created_at: "2024-06-13T14:06:20.743+02:00",
          updated_at: "2024-06-13T14:06:20.769+02:00",
        },
      ],
      attachments: [],
      html_url: "https://app.fakturoid.cz/applecorp/invoices/93",
      public_html_url:
        "https://app.fakturoid.cz/applecorp/p/nENr3UCI6g/2024-0056",
      url: "https://app.fakturoid.cz/api/v3/accounts/applecorp/invoices/93.json",
      pdf_url:
        "https://app.fakturoid.cz/api/v3/accounts/applecorp/invoices/93/download.pdf",
      subject_url:
        "https://app.fakturoid.cz/api/v3/accounts/applecorp/subjects/37.json",
      created_at: "2024-06-13T10:33:33.031+02:00",
      updated_at: "2024-06-13T14:06:20.800+02:00",
    },
    payment: {
      id: 785,
      paid_on: "2024-06-13",
      currency: "CZK",
      amount: "12100.0",
      native_amount: "12100.0",
      variable_symbol: "20240056",
      bank_account_id: 21,
      tax_document_id: null,
      created_at: "2024-06-13T14:06:20.743+02:00",
      updated_at: "2024-06-13T14:06:20.743+02:00",
    },
  },
};
