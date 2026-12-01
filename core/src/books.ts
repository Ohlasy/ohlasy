import z from "zod";

export type Book = z.infer<typeof bookSchema>;
export const bookSchema = z.object({
  id: z.number(),
  databaseId: z.string(),
  title: z.string(),
  slug: z.string(),
  subtitle: z.string(),
  description: z.string(),
  photoPortrait: z.string(),
  photoLandscape: z.string(),
  publishYear: z.string(),
  authors: z.string(),
  price: z.number().optional(),
  state: z.enum(["v prodeji", "vyprodáno"]),
});

export const sortByYear = <B extends Pick<Book, "publishYear">>(a: B, b: B) =>
  b.publishYear.localeCompare(a.publishYear);
