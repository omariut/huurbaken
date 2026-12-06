"use server";

import { randomUUID } from "node:crypto";
import { z } from "zod";
import { MAX_PHOTO_BYTES, MAX_PHOTOS, PHOTO_BUCKET, PHOTO_EXT, PHOTO_TYPES } from "@/lib/lead-photos";
import { allowLeadSubmission } from "@/lib/rate-limit";
import { createAdminClient } from "@/lib/supabase/admin";

const filesSchema = z
  .array(z.object({ type: z.enum(PHOTO_TYPES), size: z.number().int().positive().max(MAX_PHOTO_BYTES) }))
  .min(1)
  .max(MAX_PHOTOS);

export type PhotoUploadTicket = { path: string; token: string };
export type PhotoUploadResult = { ok: true; tickets: PhotoUploadTicket[] } | { ok: false; error: "invalid" | "rateLimited" | "server" };

/**
 * Issues one-time signed upload URLs so the browser uploads straight to
 * the private bucket (server actions have a ~1 MB body limit, and this
 * keeps large files off our server). Files land under pending/<session>/
 * and are only attached to a lead when the form is submitted.
 */
export async function createPhotoUploadTickets(files: unknown): Promise<PhotoUploadResult> {
  const parsed = filesSchema.safeParse(files);
  if (!parsed.success) return { ok: false, error: "invalid" };
  // Per-IP budget so the bucket can't be flooded.
  if (!(await allowLeadSubmission("photo"))) return { ok: false, error: "rateLimited" };

  const supabase = createAdminClient();
  const batch = randomUUID();
  const tickets: PhotoUploadTicket[] = [];
  for (const file of parsed.data) {
    const path = `pending/${batch}/${randomUUID()}.${PHOTO_EXT[file.type]}`;
    const { data, error } = await supabase.storage.from(PHOTO_BUCKET).createSignedUploadUrl(path);
    if (error || !data) return { ok: false, error: "server" };
    tickets.push({ path: data.path, token: data.token });
  }
  return { ok: true, tickets };
}
