import { expect, test } from "@playwright/test";
import { db, randomIp, rateLimitHash, testEmail } from "./support/db";
import { asPatientHuman, completeForm, openForm } from "./support/lead-form";

const SPAM_MESSAGE = "Your request couldn't be processed. Please try again in a minute.";

async function expectNotStored(email: string) {
  const { data } = await db().from("leads").select("id").eq("email", email);
  expect(data).toHaveLength(0);
}

test.describe("honeypot", () => {
  test.use({ extraHTTPHeaders: { "x-forwarded-for": randomIp() } });

  test("a filled honeypot is rejected and nothing is stored", async ({ page }) => {
    await asPatientHuman(page);
    const email = testEmail("honeypot");
    await openForm(page);
    // Bots fill every input they find, including the hidden one.
    await page.locator('input[name="website"]').fill("https://spam.example", { force: true });
    await completeForm(page, { name: "Bot", email });
    await expect(page.getByRole("alert").filter({ hasText: SPAM_MESSAGE })).toBeVisible();
    await expectNotStored(email);
  });
});

test.describe("minimum fill time", () => {
  test.use({ extraHTTPHeaders: { "x-forwarded-for": randomIp() } });

  test("a form 'filled' faster than a human could is rejected", async ({ page }) => {
    // Browser clock an hour ahead: the form's start timestamp is newer
    // than the server's "now", i.e. filled in less than 4 seconds.
    await page.clock.setSystemTime(new Date(Date.now() + 3_600_000));
    const email = testEmail("fast");
    await openForm(page);
    await completeForm(page, { name: "Speedy", email });
    await expect(page.getByRole("alert").filter({ hasText: SPAM_MESSAGE })).toBeVisible();
    await expectNotStored(email);
  });
});

test.describe("rate limit", () => {
  const ip = randomIp();
  test.use({ extraHTTPHeaders: { "x-forwarded-for": ip } });

  test("the 4th submission from one IP within 10 minutes is refused", async ({ page }) => {
    // Pretend this IP already submitted 3 times (same hash as the app).
    const hash = rateLimitHash("lead", ip);
    await db().from("lead_rate_limits").insert([{ ip_hash: hash }, { ip_hash: hash }, { ip_hash: hash }]);

    await asPatientHuman(page);
    const email = testEmail("ratelimit");
    await openForm(page);
    await completeForm(page, { name: "Too Eager", email });
    await expect(page.getByRole("alert").filter({ hasText: 
      "You've just sent a request. Please try again in a few minutes.",
     })).toBeVisible();
    await expectNotStored(email);
  });
});
