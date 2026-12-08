import z from "zod";

/** https://www.fakturoid.cz/api/v3/webhooks#payload-content */
export const paidInvoiceWebhookPayloadSchema = z.object({
  webhook_id: z.number(),
  event_name: z.literal("invoice_paid"),
  body: z.object({
    invoice: z.object({
      id: z.number(),
      pdf_url: z.url(),
      lines: z.array(z.object({ name: z.string() })),
    }),
    payment: z.object({
      amount: z.string(),
    }),
  }),
});
