import { zValidator } from "@hono/zod-validator";
import { existingInvoiceSchema } from "@ohlasy/core/fakturoid";
import { sortByDate } from "@ohlasy/core/transactions";
import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import z from "zod";
import type { Env } from "../env.ts";
import { authTokensMatch } from "../utils.ts";

/** https://www.fakturoid.cz/api/v3/webhooks#payload-content */
export const paidInvoiceWebhookPayloadSchema = z.object({
  webhook_id: z.number(),
  event_name: z.literal("invoice_paid"),
  body: z.object({
    invoice: existingInvoiceSchema,
    payment: z.object({
      amount: z.string(),
    }),
  }),
});

export const routes = new Hono<Env>()
  // Get all financial transactions
  .get(
    "/transactions",
    bearerAuth<Env>({
      verifyToken: async (token, c) =>
        authTokensMatch(token, await c.env.getAPIAccessToken()),
    }),
    async (c) => {
      const txs = await c.env.fetchAllTransactions();
      c.header(
        "Cache-Control",
        "public, s-maxage=86400, stale-while-revalidate=86400",
      );
      return c.json(txs.sort(sortByDate));
    },
  )
  // Fakturoid webhook to mark paid invoices
  .post(
    "/invoice-paid",
    bearerAuth<Env>({
      verifyToken: async (token, c) =>
        authTokensMatch(token, await c.env.getFakturoidWebhookSecret()),
    }),
    zValidator("json", paidInvoiceWebhookPayloadSchema),
    async (c) => {
      const { body } = c.req.valid("json");
      const { invoice } = body;
      await c.env.sendSlackMessage(
        "C08S7L477TP",
        `💰 Faktura <${invoice.public_html_url}|${invoice.custom_id ?? invoice.id}> (${invoice.lines[0].name}) úspěšně zaplacena!`,
      );
      return c.text("Nice, thank you!");
    },
  );
