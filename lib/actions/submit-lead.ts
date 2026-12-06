"use server";

import { redirect } from "next/navigation";
import { getPathname } from "@/i18n/navigation";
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

  // A4 replaces this with the Supabase insert + rate limit.
  console.info("[lead] valid submission", { locale, city: parsed.data.city });

  // next/navigation redirect is typed `never`, so TS knows we stop here.
  redirect(getPathname({ href: "/thank-you", locale }));
}
