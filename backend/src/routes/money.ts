import { zValidator } from "@hono/zod-validator";
import { sortByDate } from "@ohlasy/core/transactions";
import { Hono } from "hono";
import { bearerAuth } from "hono/bearer-auth";
import type { Env } from "../env.ts";
import { paidInvoiceWebhookPayloadSchema } from "../fakturoid.ts";
import { authTokensMatch } from "../utils.ts";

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
      console.log(JSON.stringify(c.req.valid("json"), null, 2));
      return c.text("Nice, thank you!");
    },
  );
