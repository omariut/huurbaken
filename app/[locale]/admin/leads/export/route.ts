import { type NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { parseLeadFilters } from "@/lib/admin/lead-filters";
import { leadsForExport } from "@/lib/admin/leads";
import { toCsv } from "@/lib/csv";

const columns = [
  "created_at", "status", "owner_name", "email", "phone", "property_type", "units",
  "rental_status", "monthly_rent", "street", "postcode", "city", "country", "timeline",
  "message", "locale", "id",
] as const;

export async function GET(request: NextRequest) {
  // Route handlers are public URLs: check the session here too.
  const session = await getAdminSession();
  if (session.status !== "admin") return new Response("Forbidden", { status: 403 });

  const filters = parseLeadFilters(Object.fromEntries(request.nextUrl.searchParams));
  const leads = await leadsForExport({ ...filters, page: 1 });

  const body = toCsv(leads, columns);
  const date = new Date().toISOString().slice(0, 10);

  return new Response(body, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="huurbaken-leads-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
