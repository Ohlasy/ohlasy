import { serve } from "@hono/node-server";
import app from "./app.ts";
import { liveSideEffects, type SideEffects } from "./env.ts";
import { mockEffects } from "./mocks.ts";

const port = Number(process.env.PORT) || 80;
console.log(`Server starting on port ${port}`);

const run = (effects: SideEffects) =>
  serve({ fetch: (req) => app.fetch(req, effects), port });

const dryRunMode = !!process.env.DRY_RUN;
if (dryRunMode) {
  console.log("👋 Running in dry mode.");
  run({ ...liveSideEffects, ...mockEffects });
} else {
  console.log("🍿 Running in production mode.");
  run(liveSideEffects);
}
