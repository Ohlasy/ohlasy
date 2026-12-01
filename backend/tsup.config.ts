import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/index.ts"],
  format: ["esm"],
  platform: "node",
  target: "node22",
  outDir: "dist",
  clean: true,
  // Inline our workspace packages (shipped as TS source) into the bundle so
  // the production container can run with plain `node`. Third-party runtime
  // dependencies stay external and are installed via `npm ci --omit=dev`.
  noExternal: [/^@ohlasy\//],
});
