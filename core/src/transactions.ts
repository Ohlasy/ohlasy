import z from "zod";

export type Transaction = z.infer<typeof transactionSchema>;
export const transactionSchema = z.object({
  description: z.string(),
  amount: z.number(),
  projectName: z.string(),
  category: z.string(),
  entryDate: z.string(),
  accountingYear: z.number(),
});

export const sortByDate = <T extends Pick<Transaction, "entryDate">>(
  a: T,
  b: T,
) => Date.parse(b.entryDate) - Date.parse(a.entryDate);
