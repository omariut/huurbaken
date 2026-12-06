import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

// Unit tests: pure logic only (schemas, parsers, escaping). Anything that
// needs Next.js, Supabase or a browser is covered by Playwright in e2e/.
export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL("./", import.meta.url)) },
  },
  test: {
    environment: "node",
    include: ["{lib,scripts,components}/**/*.test.ts"],
  },
});
