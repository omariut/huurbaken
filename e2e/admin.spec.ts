import { expect, test, type Page } from "@playwright/test";
import { db, insertTestLead } from "./support/db";

const ADMIN = "e2e/.auth/admin.json";
const VIEWER = "e2e/.auth/viewer.json";

test.describe("access control", () => {
  test("signed-out visitors are sent to the login page", async ({ page }) => {
    await page.goto("/en/admin/leads");
    await expect(page).toHaveURL(/\/en\/admin\/login$/);
  });

  test("a wrong password shows an error and keeps the email", async ({ page }) => {
    await page.goto("/en/admin/login");
    await page.getByLabel("Email address").fill("admin@huurbaken.test");
    await page.getByLabel("Password").fill("wrong-password");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("alert").filter({ hasText: "Email or password is incorrect." })).toBeVisible();
    await expect(page.getByLabel("Email address")).toHaveValue("admin@huurbaken.test");
  });

  test.describe("signed in without admin rights", () => {
    test.use({ storageState: VIEWER });

    test("sees 'no access' instead of the dashboard", async ({ page }) => {
      await page.goto("/en/admin");
      await expect(page.getByRole("heading", { name: "No access" })).toBeVisible();
      await expect(page.getByRole("navigation", { name: "Admin menu" })).toHaveCount(0);
    });

    test("cannot download the CSV export", async ({ page }) => {
      const res = await page.request.get("/en/admin/leads/export");
      expect(res.status()).toBe(403);
    });
  });

  test("anonymous CSV export is refused", async ({ request }) => {
    expect((await request.get("/en/admin/leads/export")).status()).toBe(403);
  });
});

test.describe("admin", () => {
  test.use({ storageState: ADMIN });

  let lead: { id: string; owner_name: string };
  test.beforeEach(async () => {
    lead = await insertTestLead(); // own data: tests never depend on seed contents
  });
  test.afterEach(async () => {
    await db().from("leads").delete().eq("id", lead.id);
  });

  test("dashboard shows the stats", async ({ page }) => {
    await page.goto("/en/admin");
    await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
    for (const label of ["New this week", "Total leads", "Open", "Conversion to bought"]) {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    }
    await expect(page.getByRole("link", { name: new RegExp(lead.owner_name) })).toBeVisible();
  });

  test("search and filters live in the URL", async ({ page }) => {
    await page.goto("/en/admin/leads");
    await page.getByLabel("Search").fill(lead.owner_name);
    await page.getByLabel("Country").selectOption("NL");
    await page.getByRole("button", { name: "Apply" }).click();
    await expect(page).toHaveURL(/q=E2E\+Admin/);
    await expect(page).toHaveURL(/country=NL/);
    await expect(page.getByText("1 lead", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: lead.owner_name })).toBeVisible();

    // A filter that excludes it: shareable URL, server-rendered result.
    await page.goto(`/en/admin/leads?q=${encodeURIComponent(lead.owner_name)}&country=DE`);
    await expect(page.getByText("No leads match these filters.")).toBeVisible();
  });

  test("CSV export respects the filters", async ({ page }) => {
    const res = await page.request.get(`/en/admin/leads/export?q=${encodeURIComponent(lead.owner_name)}`);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("text/csv");
    const lines = (await res.text()).replace(/^﻿/, "").trim().split("\r\n");
    expect(lines).toHaveLength(2); // header + our lead
    expect(lines[1]).toContain(lead.owner_name);
  });

  test("changing the status updates the badge and the timeline", async ({ page }) => {
    await page.goto(`/en/admin/leads/${lead.id}`);
    await page.getByLabel("Change status").selectOption("viewing");
    await expect(page.getByText("Status updated to Viewing")).toBeVisible();
    await page.reload();
    await expect(page.getByText("New → Viewing")).toBeVisible();
    await expect(page.getByText("by you").first()).toBeVisible();

    const { data } = await db().from("lead_status_events").select("from_status, to_status").eq("lead_id", lead.id);
    expect(data).toEqual([{ from_status: "new", to_status: "viewing" }]);
  });

  test("lead detail labels approximate vs exact locations", async ({ page }) => {
    // insertTestLead uses Utrecht's city-centre coordinates.
    await page.goto(`/en/admin/leads/${lead.id}`);
    await expect(page.getByText("Approximate (city centre)")).toBeVisible();
    await db().from("leads").update({ lat: 52.0951, lng: 5.1302 }).eq("id", lead.id);
    await page.reload();
    await expect(page.getByText("Exact pin from the owner")).toBeVisible();
    await expect(page.getByRole("link", { name: "Open in OpenStreetMap" })).toHaveAttribute("href", /mlat=52\.0951&mlon=5\.1302/);
  });

  test("adding a note", async ({ page }) => {
    await page.goto(`/en/admin/leads/${lead.id}`);
    await page.getByLabel("New note").fill("Called: wants an offer before February.");
    await page.getByRole("button", { name: "Add note" }).click();
    await expect(page.getByText("Note added")).toBeVisible();
    await expect(page.getByText("Called: wants an offer before February.")).toBeVisible();
    await expect(page.getByLabel("New note")).toHaveValue(""); // form resets
  });

  /** Keyboard drag: pick up (retry until hydrated), move one column right, drop. */
  async function keyboardMoveRight(page: Page, name: string) {
    const handle = page.getByRole("button", { name, exact: true });
    // dnd-kit marks the handle aria-pressed while dragging. Retrying covers
    // a Space press that lands before hydration (nothing happens then).
    // The live region only keeps the latest message, so it's not used here.
    await expect(async () => {
      await handle.focus();
      if ((await handle.getAttribute("aria-pressed")) !== "true") await page.keyboard.press("Space");
      await expect(handle).toHaveAttribute("aria-pressed", "true", { timeout: 1000 });
    }).toPass();
    // dnd-kit announces the starting column once it has measured the
    // droppables; moving before that can miss the target on a slow run.
    await expect(page.getByRole("status").filter({ hasText: `${name} is over column New` })).toBeAttached();
    // On a slow run the first ArrowRight can land before dnd-kit is ready.
    // Press again only while it's still over "New", so it can't overshoot.
    const status = page.getByRole("status").filter({ hasText: `${name} is over column` });
    await expect(async () => {
      if (/over column New/.test((await status.textContent()) ?? "")) await page.keyboard.press("ArrowRight");
      await expect(page.getByRole("status").filter({ hasText: `${name} is over column Contacted` })).toBeAttached({ timeout: 1500 });
    }).toPass({ timeout: 8000 });
    await page.keyboard.press("Space");
  }

  async function columnOf(page: Page, name: string) {
    return page.getByRole("region").filter({ has: page.getByRole("link", { name: `Open ${name}` }) });
  }

  test("pipeline: drag a card with the mouse", async ({ page }) => {
    await page.goto("/en/admin/pipeline");
    const handle = page.getByRole("button", { name: lead.owner_name, exact: true });
    const target = page.getByRole("region", { name: "Contacted" });
    await handle.scrollIntoViewIfNeeded();
    const from = (await handle.boundingBox())!;
    const to = (await target.boundingBox())!;
    // Real pointer moves in small steps, as dnd-kit expects.
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + 30, from.y + 10, { steps: 5 });
    await page.mouse.move(to.x + to.width / 2, to.y + 120, { steps: 15 });
    await page.mouse.up();

    await expect(page.getByText(`${lead.owner_name} moved to Contacted`)).toBeVisible();
    await expect(await columnOf(page, lead.owner_name)).toHaveAttribute("aria-label", "Contacted");
    const { data } = await db().from("leads").select("status").eq("id", lead.id).single();
    expect(data?.status).toBe("contacted");
  });

  test("pipeline: move a card with the keyboard", async ({ page }) => {
    await page.goto("/en/admin/pipeline");
    await keyboardMoveRight(page, lead.owner_name);
    await expect(page.getByText(`${lead.owner_name} moved to Contacted`)).toBeVisible();
  });

  test("pipeline: a failed save rolls the card back", async ({ page }) => {
    await page.goto("/en/admin/pipeline");
    await expect(page.getByRole("button", { name: lead.owner_name, exact: true })).toBeVisible();
    // Realistic failure: another admin deletes the lead while it's on screen,
    // so the server action's update matches no row and returns an error.
    await db().from("leads").delete().eq("id", lead.id);

    await keyboardMoveRight(page, lead.owner_name);

    await expect(page.getByText("Move failed, change rolled back.")).toBeVisible();
    // The optimistic move is undone: the card is back in "New".
    await expect(await columnOf(page, lead.owner_name)).toHaveAttribute("aria-label", "New");
  });

  test("map shows a marker per located lead", async ({ page }) => {
    await page.goto("/en/admin/map");
    await expect(page.getByRole("region", { name: "Map of leads" })).toBeVisible();
    await expect(page.locator("path.leaflet-interactive").first()).toBeVisible();
  });

  test("signing out ends the session", async ({ browser }) => {
    // Fresh login, so signing out doesn't touch the shared admin session.
    const page = await (await browser.newContext({ storageState: undefined })).newPage();
    await page.goto("/en/admin/login");
    await page.getByLabel("Email address").fill("admin@huurbaken.test");
    await page.getByLabel("Password").fill("huurbaken-demo-2026");
    await page.getByRole("button", { name: "Sign in" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/\/en\/admin\/login$/);
    await page.goto("/en/admin");
    await expect(page).toHaveURL(/\/en\/admin\/login$/);
  });
});
