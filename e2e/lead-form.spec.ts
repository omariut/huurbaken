import { expect, test } from "@playwright/test";
import { db, randomIp, testEmail } from "./support/db";
import {
  asPatientHuman,
  completeForm,
  fillStep1,
  fillStep2,
  fillStep4AndSubmit,
  openForm,
} from "./support/lead-form";

// One fake client IP for this file: at most 3 submissions per IP / 10 min.
test.use({ extraHTTPHeaders: { "x-forwarded-for": randomIp() } });

test.beforeEach(async ({ page }) => {
  await asPatientHuman(page);
});

test("hero lead start prefills the form", async ({ page }) => {
  await page.goto("/en");
  await page.getByLabel("Property postcode").fill("10115");
  await page.getByLabel("Property type").selectOption("apartment");
  await page.getByRole("button", { name: "Continue to your offer" }).click();

  await expect(page).toHaveURL(/\/en\/get-an-offer\?step=1/); // prefill params are consumed
  await expect(page.getByRole("radio", { name: /^Apartment Individual/ })).toBeChecked();
  await page.getByRole("radio", { name: "Fully rented" }).check();
  await page.getByRole("button", { name: "Next" }).click();
  // The postcode is prefilled, but the country is never switched for the visitor.
  await expect(page.getByLabel("Postcode", { exact: true })).toHaveValue("10115");
  await expect(page.getByRole("radio", { name: "Netherlands" })).toBeChecked();
});

test("shows localized errors and stays on the step", async ({ page }) => {
  await openForm(page, "nl");
  await page.getByRole("button", { name: "Volgende" }).click();
  await expect(page.getByText("Maak een keuze.").first()).toBeVisible();
  await expect(page).toHaveURL(/step=1/);
  await expect(page.getByRole("heading", { level: 2, name: "Het pand" })).toBeVisible();
});

test("accepts any postcode as free text", async ({ page }) => {
  await openForm(page);
  await fillStep1(page);
  await page.getByRole("radio", { name: "Germany" }).check();
  // A Dutch-format postcode for Germany used to be rejected; now it's free text.
  await fillStep2(page, "en", "Berlin", "1012 AB");
  await expect(page.getByRole("heading", { level: 2, name: "Timeline" })).toBeVisible();
});

test("submits a lead, stores it and clears the draft", async ({ page }) => {
  const email = testEmail("form");
  await openForm(page);
  await completeForm(page, { name: "E2E Form Owner", email, city: "Utrecht" });

  await expect(page).toHaveURL(/\/en\/thank-you$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thank you, we've received your request");
  expect(await page.evaluate(() => localStorage.getItem("huurbaken:lead-draft:v1"))).toBeNull();

  const { data } = await db().from("leads").select("*").eq("email", email).single();
  expect(data).toMatchObject({
    owner_name: "E2E Form Owner",
    property_type: "apartment",
    rental_status: "fully_rented",
    postcode: "3511 AB",
    city: "Utrecht",
    country: "NL",
    timeline: "asap",
    locale: "en",
    status: "new",
    consent: true,
    lat: 52.0907, // approximate city centre from lib/geo.ts
  });
});

test("a map pin on step 2 stores the exact location", async ({ page }) => {
  const email = testEmail("pin");
  await openForm(page);
  await fillStep1(page);
  await page.getByLabel("Postcode", { exact: true }).fill("3511 AB");
  await page.getByLabel("City", { exact: true }).fill("Utrecht");
  const map = page.getByRole("region", { name: "Map to mark your property's location" });
  await map.scrollIntoViewIfNeeded(); // it sits below the fold in a 720px window
  await expect(map).toBeVisible();
  // Leaflet needs a moment to centre on the typed city.
  await page.waitForTimeout(500);
  const box = (await map.boundingBox())!;
  // Click away from the centre so the pin differs from the city-centre fallback.
  await page.mouse.click(box.x + box.width * 0.7, box.y + box.height * 0.35);
  await expect(page.getByText("Pin placed")).toBeVisible();

  // Removing and placing again works.
  await page.getByRole("button", { name: "Remove pin" }).click();
  await expect(page.getByText("Pin placed")).toHaveCount(0);
  await page.mouse.click(box.x + box.width * 0.7, box.y + box.height * 0.35);
  await expect(page.getByText("Pin placed")).toBeVisible();

  await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("radio", { name: "As soon as possible" }).check();
  await page.getByRole("button", { name: "Next" }).click();
  await fillStep4AndSubmit(page, "en", "E2E Pin Owner", email);
  await expect(page).toHaveURL(/thank-you$/);

  const { data } = await db().from("leads").select("lat, lng").eq("email", email).single();
  // Near Utrecht, but not the stored city-centre value (52.0907, 5.1214).
  expect(data!.lat).toBeGreaterThan(51.9);
  expect(data!.lat).toBeLessThan(52.3);
  expect(data!.lng).toBeGreaterThan(4.9);
  expect(data!.lng).toBeLessThan(5.4);
  expect([data!.lat, data!.lng]).not.toEqual([52.0907, 5.1214]);
});

test("switching language mid-form keeps the step and the answers", async ({ page }) => {
  await openForm(page, "nl");
  await fillStep1(page, "nl");
  await fillStep2(page, "nl", "Utrecht");
  await expect(page).toHaveURL(/\/nl\/get-an-offer\?step=3/);

  await page.getByRole("navigation", { name: "Taal kiezen" }).getByRole("link", { name: /English/ }).click();
  await expect(page).toHaveURL(/\/en\/get-an-offer\?step=3/);
  await expect(page.getByRole("heading", { level: 2, name: "Timeline" })).toBeVisible();

  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByLabel("City", { exact: true })).toHaveValue("Utrecht");
});

test("submitting with an incomplete earlier step jumps back to it", async ({ page }) => {
  await openForm(page, "en", "?step=4");
  await fillStep4AndSubmit(page, "en", "Jumper", testEmail("jump"));
  await expect(page).toHaveURL(/step=1/);
  await expect(page.getByText("Please choose an option.").first()).toBeVisible();
});

test("uploads a photo that ends up attached to the lead", async ({ page }) => {
  const email = testEmail("photo");
  await openForm(page);
  await fillStep1(page);
  await fillStep2(page);
  // A tiny valid PNG (1×1 pixel).
  const png = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
    "base64",
  );
  await page.getByLabel("Choose photos").setInputFiles({ name: "house.png", mimeType: "image/png", buffer: png });
  await expect(page.getByRole("img", { name: "Photo 1" })).toBeVisible();

  await page.getByRole("radio", { name: "As soon as possible" }).check();
  await page.getByRole("button", { name: "Next" }).click();
  await fillStep4AndSubmit(page, "en", "E2E Photo Owner", email);
  await expect(page).toHaveURL(/thank-you$/);

  const client = db();
  const { data: lead } = await client.from("leads").select("id").eq("email", email).single();
  const { data: photos } = await client.from("lead_photos").select("storage_path").eq("lead_id", lead!.id);
  expect(photos).toHaveLength(1);
  // Moved out of pending/ into the lead's own folder.
  expect(photos![0].storage_path).toMatch(new RegExp(`^leads/${lead!.id}/.+\\.png$`));
});
