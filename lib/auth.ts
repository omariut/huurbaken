import "server-only";
import { createClient } from "@/lib/supabase/server";

export type AdminSession =
  | { status: "signedOut" }
  | { status: "forbidden"; email: string }
  | { status: "admin"; userId: string; email: string };

/**
 * Who is calling? Used by the protected admin layout and by every admin
 * server action. RLS enforces the same rule in the database, so this is
 * the first of two locks (defense in depth).
 */
export async function getAdminSession(): Promise<AdminSession> {
  const supabase = await createClient();
  // getClaims verifies the JWT signature; never trust an unverified cookie.
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return { status: "signedOut" };

  const email = typeof claims.email === "string" ? claims.email : "";
  // RLS lets a user read only their own admins row, so this answers
  // "am I an admin?" without exposing the list.
  const { data: adminRow } = await supabase
    .from("admins")
    .select("user_id")
    .eq("user_id", claims.sub)
    .maybeSingle();

  return adminRow ? { status: "admin", userId: claims.sub, email } : { status: "forbidden", email };
}
