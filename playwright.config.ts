import { defineConfig, devices } from "@playwright/test";

// Local Supabase keys etc. Process env always wins over .env files.
try {
  process.loadEnvFile(".env.local");
} catch {
  /* CI provides env vars directly */
}

export const BASE_URL = "http://localhost:3100";
export const MOCK_RESEND_URL = "http://127.0.0.1:3299";

/**
 * Integration tests: a real production build against the local Supabase
 * stack (`npx supabase start` + `db reset` first). Emails go to a local
 * mock of the Resend API (see e2e/support/mock-resend.ts), never out.
 */
export default defineConfig({
  testDir: "./e2e",
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: false,
  workers: process.env.CI ? 1 : 3,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : [["list"], ["html", { open: "never" }]],
  globalSetup: "./e2e/support/global-setup.ts",
  use: {
    baseURL: BASE_URL,
    // Use the installed Chrome: no separate browser download needed.
    channel: "chrome",
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "setup", testMatch: /auth\.setup\.ts/ },
    { name: "chrome", use: { ...devices["Desktop Chrome"], channel: "chrome" }, dependencies: ["setup"] },
  ],
  webServer: {
    command: "npm run build && npx next start -p 3100",
    url: `${BASE_URL}/nl`,
    timeout: 240_000,
    // Never reuse a server started elsewhere: it wouldn't have the mock
    // email settings below.
    reuseExistingServer: false,
    env: {
      SITE_URL: BASE_URL,
      RESEND_API_KEY: "re_e2e_dummy",
      RESEND_BASE_URL: MOCK_RESEND_URL,
      // Bare address on purpose: the app must still send as "Huurbaken".
      EMAIL_FROM: "test@e2e.test",
      LEAD_ALERT_EMAIL: "team@e2e.test",
    },
  },
});
