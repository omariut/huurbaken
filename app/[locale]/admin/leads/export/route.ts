import { type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { parseLeadFilters } from "@/lib/admin/lead-filters";
import { leadsForExport } from "@/lib/admin/leads";

const columns = [
  "created_at", "status", "owner_name", "email", "phone", "property_type", "units",
  "rental_status", "monthly_rent", "street", "postcode", "city", "country", "timeline",
  "message", "locale", "id",
] as const;

// RFC 4180 quoting, plus a guard against CSV/formula injection: a value
// starting with = + - @ would run as a formula when opened in Excel.
function cell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let s = String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function GET(request: NextRequest) {
  // Route handlers are public URLs: check the session here too.
  const session = await getAdminSession();
  if (session.status !== "admin") return new Response("Forbidden", { status: 403 });

  const filters = parseLeadFilters(Object.fromEntries(request.nextUrl.searchParams));
  const leads = await leadsForExport({ ...filters, page: 1 });

  const lines = [columns.join(","), ...leads.map((l) => columns.map((c) => cell(l[c])).join(","))];
  // BOM so Excel opens UTF-8 (ü, ë…) correctly.
  const body = "﻿" + lines.join("\r\n");
  const date = new Date().toISOString().slice(0, 10);

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="huurbaken-leads-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
