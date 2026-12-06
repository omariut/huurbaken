import { z } from "zod";
import { countries, leadStatuses, propertyTypes } from "@/lib/lead-options";

// Leads list state lives in the URL (?q=&status=&page=…): shareable,
// survives refresh and back/forward, and the server can render it directly.
const blankToUndefined = (v: unknown) => (v === "" || v === null ? undefined : v);

export const leadFiltersSchema = z.object({
  q: z.preprocess(blankToUndefined, z.string().trim().max(100).optional()),
  status: z.preprocess(blankToUndefined, z.enum(leadStatuses).optional()).catch(undefined),
  type: z.preprocess(blankToUndefined, z.enum(propertyTypes).optional()).catch(undefined),
  country: z.preprocess(blankToUndefined, z.enum(countries).optional()).catch(undefined),
  sort: z.enum(["newest", "oldest"]).catch("newest"),
  page: z.coerce.number().int().min(1).max(1000).catch(1),
});

export type LeadFilters = z.infer<typeof leadFiltersSchema>;

type RawParams = Record<string, string | string[] | undefined>;

export function parseLeadFilters(params: RawParams): LeadFilters {
  const flat = Object.fromEntries(
    Object.entries(params).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v]),
  );
  return leadFiltersSchema.parse(flat);
}

/** Back to a query object for links, dropping defaults. */
export function filtersToQuery(f: Partial<LeadFilters>): Record<string, string> {
  const q: Record<string, string> = {};
  if (f.q) q.q = f.q;
  if (f.status) q.status = f.status;
  if (f.type) q.type = f.type;
  if (f.country) q.country = f.country;
  if (f.sort && f.sort !== "newest") q.sort = f.sort;
  if (f.page && f.page > 1) q.page = String(f.page);
  return q;
}
