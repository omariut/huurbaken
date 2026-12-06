import { createHash } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

/** Service-role client for test setup, assertions and cleanup only. */
export function db() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Supabase env missing: run `npx supabase start` and fill .env.local");
  return createClient(url, key, { auth: { persistSession: false } });
}

/** Every lead created by tests uses this domain, so cleanup can find them. */
export const TEST_EMAIL_DOMAIN = "e2e.test";
export const testEmail = (label: string) =>
  `${label}.${Date.now()}.${Math.random().toString(36).slice(2, 7)}@${TEST_EMAIL_DOMAIN}`;

/** A random client IP per test file, so rate limits don't leak between files. */
export const randomIp = () =>
  `10.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}.${Math.floor(Math.random() * 250)}`;

/** Same hash as lib/rate-limit.ts, to pre-fill the limiter in tests. */
export const rateLimitHash = (kind: "lead" | "photo", ip: string) =>
  createHash("sha256").update(`${process.env.RATE_LIMIT_SALT ?? ""}:${kind}:${ip}`).digest("hex");

export async function insertTestLead(overrides: Record<string, unknown> = {}) {
  const name = `E2E Admin ${Math.random().toString(36).slice(2, 8)}`;
  const { data, error } = await db()
    .from("leads")
    .insert({
      locale: "en",
      owner_name: name,
      email: testEmail("admin"),
      property_type: "apartment",
      postcode: "3511 AB",
      city: "Utrecht",
      country: "NL",
      units: 1,
      rental_status: "fully_rented",
      timeline: "asap",
      consent: true,
      lat: 52.0907,
      lng: 5.1214,
      ...overrides,
    })
    .select("id, owner_name")
    .single();
  if (error) throw error;
  return data as { id: string; owner_name: string };
}

export async function deleteTestLeads() {
  const client = db();
  const { data: leads } = await client.from("leads").select("id").like("email", `%@${TEST_EMAIL_DOMAIN}`);
  const ids = (leads ?? []).map((l) => l.id);
  if (!ids.length) return;
  const { data: photos } = await client.from("lead_photos").select("storage_path").in("lead_id", ids);
  if (photos?.length) await client.storage.from("lead-photos").remove(photos.map((p) => p.storage_path));
  await client.from("leads").delete().in("id", ids);
}
