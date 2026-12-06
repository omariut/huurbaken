import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";

/**
 * Health check for uptime monitoring (e.g. UptimeRobot).
 *
 * Does one tiny database read on every call, which also keeps the
 * Supabase free-tier project from pausing after a week without activity
 * (the public pages are static and never touch the database).
 * Returns no data: only ok/not ok, with 503 so monitors can alert.
 */
export async function GET() {
  // Request-time only: never prerendered or cached, so each ping hits the DB.
  await connection();

  try {
    const { error } = await createAdminClient().from("leads").select("id").limit(1);
    if (error) throw error;
    return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  } catch {
    return Response.json({ ok: false }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
