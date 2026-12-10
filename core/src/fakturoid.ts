import z from "zod";

export type InvoiceLine = z.infer<typeof invoiceLineSchema>;
export type NewInvoice = z.infer<typeof newInvoiceSchema>;
export type SavedInvoice = z.infer<typeof existingInvoiceSchema>;
export type NewSubject = z.infer<typeof newSubjectSchema>;
export type SavedSubject = z.infer<typeof existingSubjectSchema>;

/** https://www.fakturoid.cz/api/v3/invoices#lines */
export const invoiceLineSchema = z.object({
  name: z.string(),
  unit_price: z.string(),
  quantity: z.string().optional(),
  unit_name: z.string().optional(),
});

/** https://www.fakturoid.cz/api/v3/invoices */
export const newInvoiceSchema = z.object({
  subject_id: z.number(),
  lines: z.array(invoiceLineSchema).nonempty(),
  tags: z.array(z.string()).optional().default([]),
});

export const existingInvoiceSchema = newInvoiceSchema.extend({
  id: z.number(),
  custom_id: z.string().nullish(),
  number: z.string().nullish(),
  pdf_url: z.url(),
  public_html_url: z.url(),
});

export const newSubjectSchema = z.object({
  name: z.string(),
  email: z.email().optional(),
  phone: z.string().optional(),
});

export const existingSubjectSchema = newSubjectSchema.extend({
  id: z.number(),
});
