import { Hono } from "hono";
import { cors } from "hono/cors";
import { getAllBanners } from "./db/banners.ts";
import type { Env } from "./env.ts";
import { routes as analyticsRoutes } from "./routes/analytics.ts";
import { routes as moneyRoutes } from "./routes/money.ts";
import { routes as newsletterRoutes } from "./routes/newsletter.ts";
import { routes as slackRoutes } from "./routes/slackbot.ts";
import { routes as storeRoutes } from "./routes/store.ts";

export const app = new Hono<Env>();

// Allow browser calls from the production website
app.use(
  "*",
  cors({
    origin: [
      "https://ohlasy.info",
      "https://www.ohlasy.info",
      "https://static.ohlasy.info",
      "http://localhost:3000",
    ],
    allowMethods: ["POST", "GET", "OPTIONS"],
    allowHeaders: ["Content-Type"],
  }),
);

// Merge routes. This has to be done in the chaining fashion
// in order to build the app route schema correctly into `routes`.
const routes = app
  .get("/", (c) => c.text("Hello!\n"))
  .get("/banners", async (c) => {
    c.header(
      "Cache-Control",
      "public, s-maxage=300, stale-while-revalidate=300",
    );
    return c.json(await getAllBanners());
  })
  .route("/newsletter", newsletterRoutes)
  .route("/slackbot", slackRoutes)
  .route("/store", storeRoutes)
  .route("/analytics", analyticsRoutes)
  .route("/money", moneyRoutes);

// This can be imported from the client for type-safe backend calls
export type RoutingSchema = typeof routes;

export default app;
