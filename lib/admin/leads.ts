import "server-only";
import { leadStatuses, type LeadStatus } from "@/lib/lead-options";
import { isAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { Database } from "@/lib/supabase/database.types";
import type { LeadFilters } from "./lead-filters";

// All admin reads use the *user's* client, so RLS applies: if the caller
// isn't an admin, Postgres simply returns nothing.

export type Lead = Database["public"]["Tables"]["leads"]["Row"];
export type LeadNote = Database["public"]["Tables"]["lead_notes"]["Row"];
export type LeadStatusEvent = Database["public"]["Tables"]["lead_status_events"]["Row"];

export const PAGE_SIZE = 20;

// Characters with meaning inside PostgREST's or() filter syntax.
const sanitizeSearch = (q: string) => q.replace(/[,()*%\\]/g, " ").trim();

function applyFilters<T extends { or: (f: string) => T; eq: (c: string, v: string) => T }>(
  query: T,
  f: LeadFilters,
): T {
  let q = query;
  if (f.q) {
    const s = sanitizeSearch(f.q);
    if (s) q = q.or(`owner_name.ilike.%${s}%,city.ilike.%${s}%,postcode.ilike.%${s}%`);
  }
  if (f.status) q = q.eq("status", f.status);
  if (f.type) q = q.eq("property_type", f.type);
  if (f.country) q = q.eq("country", f.country);
  return q;
}

export async function listLeads(f: LeadFilters) {
  if (!(await isAdmin())) return { leads: [], total: 0 };
  const supabase = await createClient();
  const from = (f.page - 1) * PAGE_SIZE;
  const query = supabase
    .from("leads")
    .select("id, created_at, owner_name, city, postcode, country, property_type, units, status, monthly_rent", {
      count: "exact",
    });
  const { data, count, error } = await applyFilters(query, f)
    .order("created_at", { ascending: f.sort === "oldest" })
    .range(from, from + PAGE_SIZE - 1);
  if (error) throw new Error(error.message);
  return { leads: data, total: count ?? 0 };
}

/** Same filters as the table, unpaginated (capped), for CSV export. */
export async function leadsForExport(f: LeadFilters) {
  if (!(await isAdmin())) return [];
  const supabase = await createClient();
  const { data, error } = await applyFilters(supabase.from("leads").select("*"), f)
    .order("created_at", { ascending: f.sort === "oldest" })
    .limit(5000);
  if (error) throw new Error(error.message);
  return data;
}

export async function getLeadDetail(id: string) {
  if (!(await isAdmin())) return { lead: null, notes: [], events: [] };
  const supabase = await createClient();
  const [lead, notes, events] = await Promise.all([
    supabase.from("leads").select("*").eq("id", id).maybeSingle(),
    supabase.from("lead_notes").select("*").eq("lead_id", id).order("created_at", { ascending: false }),
    supabase.from("lead_status_events").select("*").eq("lead_id", id).order("created_at", { ascending: true }),
  ]);
  if (lead.error) throw new Error(lead.error.message);
  return { lead: lead.data, notes: notes.data ?? [], events: events.data ?? [] };
}

export async function getPipelineLeads() {
  if (!(await isAdmin())) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .select("id, owner_name, city, country, property_type, units, status, created_at")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(error.message);
  return data;
}

function emptyStats() {
  const perStatus = Object.fromEntries(leadStatuses.map((s) => [s, 0])) as Record<LeadStatus, number>;
  return { total: 0, newThisWeek: 0, perStatus, conversion: 0, open: 0, recent: [] };
}

export async function getDashboardStats() {
  if (!(await isAdmin())) return emptyStats();
  const supabase = await createClient();
  // Small dataset: one narrow query and aggregate in JS. At scale this
  // would become SQL views / RPCs with GROUP BY.
  const { data, error } = await supabase
    .from("leads")
    .select("id, created_at, status, owner_name, city, country, property_type")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);

  const weekAgo = Date.now() - 7 * 86_400_000;
  const perStatus = Object.fromEntries(leadStatuses.map((s) => [s, 0])) as Record<LeadStatus, number>;
  let newThisWeek = 0;
  for (const l of data) {
    perStatus[l.status as LeadStatus] += 1;
    if (new Date(l.created_at).getTime() >= weekAgo) newThisWeek += 1;
  }
  const total = data.length;
  // Conversion over closed deals only: bought / (bought + lost).
  const closed = perStatus.bought + perStatus.lost;
  return {
    total,
    newThisWeek,
    perStatus,
    conversion: closed ? perStatus.bought / closed : 0,
    open: total - closed,
    recent: data.slice(0, 6),
  };
}

export async function getMapLeads() {
  if (!(await isAdmin())) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("leads")
    .select("id, owner_name, city, country, status, property_type, lat, lng")
    .order("created_at", { ascending: false })
    .limit(1000);
  if (error) throw new Error(error.message);
  return data;
}

/**
 * Signed, expiring URLs for a lead's photos. The bucket is private; the
 * storage policy lets only admins create these (user client, RLS applies).
 */
export async function getLeadPhotoUrls(leadId: string) {
  if (!(await isAdmin())) return [];
  const supabase = await createClient();
  const { data: rows } = await supabase
    .from("lead_photos")
    .select("storage_path")
    .eq("lead_id", leadId)
    .order("created_at");
  if (!rows?.length) return [];
  const { data } = await supabase.storage
    .from("lead-photos")
    .createSignedUrls(rows.map((r) => r.storage_path), 3600);
  return (data ?? []).filter((d) => d.signedUrl).map((d) => d.signedUrl as string);
}
