import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/admin";

const WINDOW_MINUTES = 10;
// Separate budgets: re-picking photos must not block the actual submission.
const LIMITS = { lead: 3, photo: 10 } as const;
type LimitKind = keyof typeof LIMITS;

async function clientIpHash(kind: LimitKind) {
  const h = await headers();
  // Vercel and most proxies put the real client first in x-forwarded-for.
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
  // Store a salted hash, never the raw IP (data minimisation, GDPR).
  return createHash("sha256")
    .update(`${process.env.RATE_LIMIT_SALT ?? ""}:${kind}:${ip}`)
    .digest("hex");
}

/**
 * Sliding-window limit backed by Postgres, so it works across serverless
 * instances (an in-memory Map would reset per instance). Returns false when
 * the caller is over the limit; otherwise records this attempt.
 */
export async function allowLeadSubmission(kind: LimitKind = "lead"): Promise<boolean> {
  const supabase = createAdminClient();
  const ipHash = await clientIpHash(kind);
  const since = new Date(Date.now() - WINDOW_MINUTES * 60_000).toISOString();

  const { count, error } = await supabase
    .from("lead_rate_limits")
    .select("id", { count: "exact", head: true })
    .eq("ip_hash", ipHash)
    .gte("created_at", since);

  // If the limiter itself fails, let the lead through: losing a real
  // landlord is worse than an occasional extra spam row.
  if (error) return true;
  if ((count ?? 0) >= LIMITS[kind]) return false;

  await supabase.from("lead_rate_limits").insert({ ip_hash: ipHash });
  // Opportunistic cleanup keeps the table tiny.
  await supabase
    .from("lead_rate_limits")
    .delete()
    .lt("created_at", new Date(Date.now() - 24 * 3_600_000).toISOString());
  return true;
}
