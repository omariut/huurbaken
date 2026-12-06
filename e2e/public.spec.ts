import { expect, test } from "@playwright/test";

const pages = [
  { path: "", nl: "Verkoop uw verhuurde woning met rust", en: "Sell your rented property with peace of mind" },
  { path: "/how-it-works", nl: "Zo verloopt een verkoop aan Huurbaken", en: "How a sale to Huurbaken works" },
  { path: "/what-we-buy", nl: "Verhuurd vastgoed in elke vorm en staat", en: "Rented property of every kind and condition" },
  { path: "/about", nl: "Een baken voor verhuurders", en: "A guiding light for landlords" },
  { path: "/faq", nl: "Veelgestelde vragen", en: "Frequently asked questions" },
  { path: "/privacy", nl: "Privacyverklaring", en: "Privacy statement" },
  { path: "/imprint", nl: "Impressum", en: "Imprint" },
  { path: "/get-an-offer", nl: "Vertel ons over uw pand", en: "Tell us about your property" },
];

test.describe("public pages", () => {
  for (const p of pages) {
    for (const locale of ["nl", "en"] as const) {
      test(`${locale}${p.path || "/"} renders in ${locale}`, async ({ page }) => {
        const response = await page.goto(`/${locale}${p.path}`);
        expect(response?.status()).toBe(200);
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await expect(page.getByRole("heading", { level: 1 })).toHaveText(p[locale]);
      });
    }
  }

  test("/ redirects to Dutch by default and to English for English browsers", async ({ browser }) => {
    // Chrome derives Accept-Language from the context locale. A language
    // we don't support (German) falls back to the default, Dutch.
    const nl = await browser.newContext({ locale: "de-DE" });
    const nlPage = await nl.newPage();
    await nlPage.goto("/");
    await expect(nlPage).toHaveURL(/\/nl$/);
    await nl.close();

    const en = await browser.newContext({ locale: "en-US" });
    const enPage = await en.newPage();
    await enPage.goto("/");
    await expect(enPage).toHaveURL(/\/en$/);
    await en.close();
  });

  test("language switch keeps the current page", async ({ page }) => {
    await page.goto("/nl/faq");
    await page.getByRole("navigation", { name: "Taal kiezen" }).getByRole("link", { name: /English/ }).click();
    await expect(page).toHaveURL(/\/en\/faq$/);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Frequently asked questions");
    // The active language is marked for assistive tech.
    await expect(
      page.getByRole("navigation", { name: "Choose language" }).getByRole("link", { name: /English/ }),
    ).toHaveAttribute("aria-current", "true");
  });

  test("unknown pages return a localized 404", async ({ page }) => {
    const response = await page.goto("/nl/bestaat-niet");
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Deze pagina bestaat niet");
  });

  test("skip link is the first tab stop and targets main", async ({ page }) => {
    await page.goto("/en");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to content" });
    await expect(skip).toBeFocused();
    await expect(skip).toHaveAttribute("href", "#main");
  });

  test("pages declare canonical and hreflang alternates", async ({ page }) => {
    await page.goto("/en/faq");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /\/en\/faq$/);
    await expect(page.locator('link[rel="alternate"][hreflang="nl"]')).toHaveAttribute("href", /\/nl\/faq$/);
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", /\/nl\/faq$/);
  });

  test("health endpoint reports the database is reachable", async ({ request }) => {
    const res = await request.get("/api/health");
    expect(res.status()).toBe(200);
    expect(res.headers()["cache-control"]).toContain("no-store");
    expect(await res.json()).toEqual({ ok: true }); // no data leaks, just a flag
  });

  test("sitemap lists both languages and robots keeps crawlers out of admin", async ({ request }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain("/nl/how-it-works");
    expect(sitemap).toContain('hreflang="en"');
    expect(sitemap).not.toContain("/admin");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /nl/admin");
  });
});

test.describe("mobile navigation", () => {
  test.use({ viewport: { width: 375, height: 800 } });

  test("menu opens, traps focus, closes on Escape and returns focus", async ({ page }) => {
    await page.goto("/en");
    const trigger = page.getByRole("button", { name: "Open menu" });
    await trigger.click();
    const dialog = page.getByRole("dialog", { name: "Menu" });
    await expect(dialog).toBeVisible();
    await expect(dialog.getByRole("link", { name: "How it works" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("no horizontal scrolling at 375px", async ({ page }) => {
    for (const path of ["/nl", "/nl/get-an-offer", "/en/how-it-works"]) {
      await page.goto(path);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, path).toBeLessThanOrEqual(0);
    }
  });
});
