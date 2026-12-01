import z from "zod";

export type DeliveryType = z.infer<typeof deliveryTypeSchema>;
export const deliveryTypeSchema = z.enum(["osobně", "poštou", "knihkupectví"]);

/** Incoming order as sent by client */
export type IncomingOrder = z.infer<typeof incomingOrderSchema>;
export const incomingOrderSchema = z.object({
  orderedItemId: z.string(),
  itemCount: z.number().int().positive().max(10),
  deliveryType: deliveryTypeSchema,
  deliveryName: z.string(),
  deliveryAddress: z.string().optional(),
  deliveryEmail: z.email(),
  deliveryPhone: z.string(),
});

/** Order being saved to the DB or read from it */
export type SavedOrder = z.infer<typeof savedOrderSchema>;
export const savedOrderSchema = incomingOrderSchema.extend({
  id: z.number(),
  invoiceUrl: z.string(),
  status: z.enum(["nová", "vyřízená", "stornovaná"]),
});
