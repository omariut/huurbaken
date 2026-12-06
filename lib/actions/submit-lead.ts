"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { getPathname } from "@/i18n/navigation";
import { sendLeadEmails } from "@/lib/email/lead-emails";
import { approximateCoordinates } from "@/lib/geo";
import { PHOTO_BUCKET } from "@/lib/lead-photos";
import { allowLeadSubmission } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  leadSchema,
  submissionMetaSchema,
  type LeadField,
} from "@/lib/validation/lead";

export type SubmitLeadError = {
  ok: false;
  error: "validation" | "spam" | "rateLimited" | "server";
  fieldErrors?: Partial<Record<LeadField, string>>;
};

// Humans need more than a few seconds for four steps; bots post instantly.
const MIN_FILL_MS = 4000;

/**
 * Moves uploaded photos from pending/ into the lead's own folder and
 * records them. Moving (rather than trusting the path) proves the file
 * exists and claims it, so a path can't be attached to two leads.
 * Failures are logged and skipped: photos are optional.
 */
async function attachPhotos(leadId: string, paths: string[]) {
  const supabase = createAdminClient();
  const rows: { lead_id: string; storage_path: string }[] = [];
  for (const from of paths) {
    const to = `leads/${leadId}/${from.split("/").pop()}`;
    const { error } = await supabase.storage.from(PHOTO_BUCKET).move(from, to);
    if (error) console.warn("[lead] photo move failed", from, error.message);
    else rows.push({ lead_id: leadId, storage_path: to });
  }
  if (rows.length) await supabase.from("lead_photos").insert(rows);
}

/**
 * Validates and stores a lead. On success it redirects to the thank-you
 * page (redirect() throws, so a resolved value always means an error).
 * Never trust the client: the same Zod schema runs again here.
 */
export async function submitLead(values: unknown, meta: unknown): Promise<SubmitLeadError> {
  const parsedMeta = submissionMetaSchema.safeParse(meta);
  if (!parsedMeta.success) return { ok: false, error: "spam" };
  const { website, startedAt, locale } = parsedMeta.data;

  // Honeypot filled or impossibly fast: pretend nothing is wrong to the
  // bot, but don't store anything.
  if (website !== "" || Date.now() - startedAt < MIN_FILL_MS) {
    return { ok: false, error: "spam" };
  }

  const parsed = leadSchema.safeParse(values);
  if (!parsed.success) {
    const fieldErrors: Partial<Record<LeadField, string>> = {};
    for (const issue of parsed.error.issues) {
      const field = issue.path[0] as LeadField;
      fieldErrors[field] ??= issue.message;
    }
    return { ok: false, error: "validation", fieldErrors };
  }

  if (!(await allowLeadSubmission())) return { ok: false, error: "rateLimited" };

  const lead = parsed.data;
  // Prefer the owner's map pin; otherwise approximate from the city name.
  const coords =
    lead.lat != null && lead.lng != null ? { lat: lead.lat, lng: lead.lng } : approximateCoordinates(lead.city);
  // Service-role client: anon has no insert rights (RLS), and this key
  // never leaves the server. Input is already validated above.
  const supabase = createAdminClient();
  const { data: inserted, error } = await supabase.from("leads").insert({
    locale,
    owner_name: lead.ownerName,
    email: lead.email,
    phone: lead.phone || null,
    property_type: lead.propertyType,
    street: lead.street || null,
    postcode: lead.postcode,
    city: lead.city,
    country: lead.country,
    units: lead.units,
    rental_status: lead.rentalStatus,
    monthly_rent: lead.monthlyRent ?? null,
    timeline: lead.timeline,
    message: lead.message || null,
    consent: lead.consent,
    lat: coords?.lat ?? null,
    lng: coords?.lng ?? null,
  }).select("id").single();

  if (error) {
    console.error("[lead] insert failed", error.message);
    return { ok: false, error: "server" };
  }

  if (lead.photos.length) await attachPhotos(inserted.id, lead.photos);

  // after() runs once the response (our redirect) has been sent: the owner
  // sees the thank-you page immediately, emails go out in the background.
  // Trade-off: if sending fails, the visitor isn't told (but the lead is
  // stored and visible in admin, so nobody is lost).
  after(() => sendLeadEmails(lead, inserted.id, locale));

  // next/navigation redirect is typed `never`, so TS knows we stop here.
  redirect(getPathname({ href: "/thank-you", locale }));
}
