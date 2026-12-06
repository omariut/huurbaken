import { expect, test as setup } from "@playwright/test";

// Sign in once per run and save the session cookies; specs reuse them via
// storageState instead of logging in for every test. Credentials are the
// local seed users from supabase/seed.sql.
const users = [
  { file: "e2e/.auth/admin.json", email: "admin@huurbaken.test", password: "huurbaken-demo-2026", landing: "Dashboard" },
  { file: "e2e/.auth/viewer.json", email: "viewer@huurbaken.test", password: "huurbaken-viewer-2026", landing: "No access" },
];

for (const user of users) {
  setup(`sign in as ${user.email}`, async ({ page }) => {
    await page.goto("/en/admin/login");
    await page.getByLabel("Email address").fill(user.email);
    await page.getByLabel("Password").fill(user.password);
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("heading", { level: 1, name: user.landing })).toBeVisible();
    await page.context().storageState({ path: user.file });
  });
}
