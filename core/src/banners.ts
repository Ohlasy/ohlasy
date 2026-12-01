import z from "zod";

export type Banner = z.infer<typeof bannerSchema>;
export const bannerSchema = z.object({
  name: z.string(),
  image: z.url(),
  url: z.url(),
  alt: z.string(),
});
