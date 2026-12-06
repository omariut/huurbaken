"use server";

import { redirect } from "next/navigation";
import { getPathname } from "@/i18n/navigation";
import { approximateCoordinates } from "@/lib/geo";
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
  const coords = approximateCoordinates(lead.city);
  // Service-role client: anon has no insert rights (RLS), and this key
  // never leaves the server. Input is already validated above.
  const supabase = createAdminClient();
  const { error } = await supabase.from("leads").insert({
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
  });

  if (error) {
    console.error("[lead] insert failed", error.message);
    return { ok: false, error: "server" };
  }

  // next/navigation redirect is typed `never`, so TS knows we stop here.
  redirect(getPathname({ href: "/thank-you", locale }));
}
