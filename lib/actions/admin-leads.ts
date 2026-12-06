"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getAdminSession } from "@/lib/auth";
import { leadStatuses } from "@/lib/lead-options";
import { createClient } from "@/lib/supabase/server";

// Server actions are public HTTP endpoints: anyone can call them with any
// arguments. So every action re-checks the session and validates input,
// and writes go through the user's client so RLS is the second lock.

export type ActionResult = { ok: true } | { ok: false; error: "forbidden" | "invalid" | "failed" };

function revalidateAdmin(leadId?: string) {
  // Re-render these routes on the next request so lists, stats and the
  // pipeline show the new state ("layout" covers both locales).
  revalidatePath("/[locale]/admin", "layout");
  if (leadId) revalidatePath(`/[locale]/admin/leads/${leadId}`, "page");
}

const statusInput = z.object({ leadId: z.uuid(), status: z.enum(leadStatuses) });

export async function updateLeadStatus(leadId: string, status: string): Promise<ActionResult> {
  const session = await getAdminSession();
  if (session.status !== "admin") return { ok: false, error: "forbidden" };
  const parsed = statusInput.safeParse({ leadId, status });
  if (!parsed.success) return { ok: false, error: "invalid" };

  const supabase = await createClient();
  // The DB trigger writes the lead_status_events row (who, from, to, when).
  const { error, count } = await supabase
    .from("leads")
    .update({ status: parsed.data.status }, { count: "exact" })
    .eq("id", parsed.data.leadId);
  if (error || count === 0) return { ok: false, error: "failed" };

  revalidateAdmin(parsed.data.leadId);
  return { ok: true };
}

const noteInput = z.object({ leadId: z.uuid(), body: z.string().trim().min(1).max(5000) });

export type NoteState = { ok: boolean; error?: "forbidden" | "invalid" | "failed"; at?: number } | null;

export async function addLeadNote(_prev: NoteState, formData: FormData): Promise<NoteState> {
  const session = await getAdminSession();
  if (session.status !== "admin") return { ok: false, error: "forbidden" };
  const parsed = noteInput.safeParse({ leadId: formData.get("leadId"), body: formData.get("body") });
  if (!parsed.success) return { ok: false, error: "invalid" };

  const supabase = await createClient();
  const { error } = await supabase
    .from("lead_notes")
    .insert({ lead_id: parsed.data.leadId, body: parsed.data.body, author_id: session.userId });
  if (error) return { ok: false, error: "failed" };

  revalidateAdmin(parsed.data.leadId);
  // `at` changes every time, so the form can reset itself after success.
  return { ok: true, at: Date.now() };
}
