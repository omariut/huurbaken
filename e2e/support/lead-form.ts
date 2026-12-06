import { expect, type Page } from "@playwright/test";

const labels = {
  en: {
    next: "Next",
    submit: "Submit and get an offer",
    fullyRented: "Fully rented",
    asap: "As soon as possible",
    postcode: "Postcode",
    city: "City",
    name: "Your name",
    email: "Email address",
    type: /^Apartment Individual/
  },
  nl: {
    next: "Volgende",
    submit: "Verstuur en ontvang een bod",
    fullyRented: "Volledig verhuurd",
    asap: "Zo snel mogelijk",
    postcode: "Postcode",
    city: "Plaats",
    name: "Uw naam",
    email: "E-mailadres",
    type: /^Appartement Losse/
  },
} as const;

export type Locale = keyof typeof labels;
export const formLabels = labels;

/**
 * The server rejects forms filled in under 4 seconds (bot check). Shifting
 * the browser clock a minute back makes the form's start timestamp old
 * enough, so tests don't need to sleep.
 */
export async function asPatientHuman(page: Page) {
  await page.clock.setSystemTime(new Date(Date.now() - 60_000));
}

export async function openForm(page: Page, locale: Locale = "en", query = "") {
  await page.goto(`/${locale}/get-an-offer${query}`);
  // The current step heading inside the form (other h2s exist in the aside/footer).
  await expect(page.locator("form").getByRole("heading", { level: 2 })).toBeVisible();
}

export async function fillStep1(page: Page, locale: Locale = "en") {
  const l = labels[locale];
  await page.getByRole("radio", { name: l.type }).check();
  await page.getByRole("radio", { name: l.fullyRented }).check();
  await page.getByRole("button", { name: l.next }).click();
}

export async function fillStep2(page: Page, locale: Locale = "en", city = "Utrecht", postcode = "3511 AB") {
  const l = labels[locale];
  await page.getByLabel(l.postcode, { exact: true }).fill(postcode);
  await page.getByLabel(l.city, { exact: true }).fill(city);
  await page.getByRole("button", { name: l.next }).click();
}

export async function fillStep3(page: Page, locale: Locale = "en") {
  const l = labels[locale];
  await page.getByRole("radio", { name: l.asap }).check();
  await page.getByRole("button", { name: l.next }).click();
}

export async function fillStep4AndSubmit(page: Page, locale: Locale, name: string, email: string) {
  const l = labels[locale];
  await page.getByLabel(l.name, { exact: true }).fill(name);
  await page.getByLabel(l.email, { exact: true }).fill(email);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: l.submit }).click();
}

export async function completeForm(page: Page, opts: { locale?: Locale; name: string; email: string; city?: string }) {
  const locale = opts.locale ?? "en";
  await fillStep1(page, locale);
  await fillStep2(page, locale, opts.city);
  await fillStep3(page, locale);
  await fillStep4AndSubmit(page, locale, opts.name, opts.email);
}
