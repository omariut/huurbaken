import { expect, test } from "@playwright/test";
import { MOCK_RESEND_URL } from "../playwright.config";
import { db, randomIp, testEmail } from "./support/db";
import { asPatientHuman, completeForm, openForm } from "./support/lead-form";
import type { CapturedEmail } from "./support/mock-resend";

test.use({ extraHTTPHeaders: { "x-forwarded-for": randomIp() } });

async function emailsTo(address: string): Promise<CapturedEmail[]> {
  const all: CapturedEmail[] = await (await fetch(`${MOCK_RESEND_URL}/__captured`)).json();
  return all.filter((e) => [e.to].flat().includes(address));
}

test("a submission sends a localized owner confirmation and a team alert", async ({ page }) => {
  await asPatientHuman(page);
  const email = testEmail("mail");
  await openForm(page, "nl");
  // A name with markup proves user input is escaped in the HTML email.
  await completeForm(page, { locale: "nl", name: "Jan <b>de Vries</b>", email, city: "Utrecht" });
  await expect(page).toHaveURL(/\/nl\/thank-you$/);

  // Emails are sent in after(), i.e. after the redirect: poll for them.
  await expect.poll(async () => (await emailsTo(email)).length, { timeout: 10_000 }).toBe(1);
  const [owner] = await emailsTo(email);
  expect(owner.from).toBe("Huurbaken <test@e2e.test>");
  expect(owner.subject).toBe("We hebben uw aanvraag ontvangen");
  expect(owner.html).toContain('<html lang="nl">');
  expect(owner.html).toContain("Beste Jan &lt;b&gt;de Vries&lt;/b&gt;,");
  expect(owner.html).not.toContain("<b>de Vries</b>");
  expect(owner.text).toContain("Utrecht");

  const { data: lead } = await db().from("leads").select("id").eq("email", email).single();
  const alerts = (await emailsTo("team@e2e.test")).filter((e) => e.html.includes(lead!.id));
  expect(alerts).toHaveLength(1);
  expect(alerts[0].from).toBe("Huurbaken <test@e2e.test>");
  expect(alerts[0].subject).toBe("Nieuwe lead: Appartement in Utrecht");
  expect(alerts[0].reply_to).toEqual(email);
  expect(alerts[0].html).toContain(`http://localhost:3100/nl/admin/leads/${lead!.id}`);
});
