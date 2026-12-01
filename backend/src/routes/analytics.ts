import { type Env, Hono } from "hono";
import z from "zod";

type TopPageResponse = z.infer<typeof topPageResponseSchema>;
const topPageResponseSchema = z.object({
  results: z.array(
    z.object({
      page: z.string(),
      visitors: z.number(),
    }),
  ),
});

async function queryTopPages(
  siteId = "ohlasy.info",
  period = "30d",
  property = "event:page",
  limit = 15,
): Promise<TopPageResponse> {
  const apiKey = process.env.PLAUSIBLE_KEY ?? "";
  const root = "https://plausible.io/api/v1/stats/breakdown";
  const url = `${root}?site_id=${siteId}&period=${period}&property=${property}&limit=${limit}`;
  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${apiKey}` },
  });
  return await response.json().then(topPageResponseSchema.parse);
}

export const routes = new Hono<Env>().get("/monthly-top-pages", async (c) => {
  const report = await queryTopPages();
  c.header(
    "Cache-Control",
    "public, s-maxage=86400, stale-while-revalidate=86400",
  );
  return c.json(report.results);
});
