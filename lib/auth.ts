import "server-only";
import { cache } from "react";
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
// cache(): one check per request, shared by the layout gate, every page's
// data functions and server actions.
export const getAdminSession = cache(async function getAdminSession(): Promise<AdminSession> {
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
});

/**
 * Next renders a page in parallel with its layouts, so the layout's gate
 * does not stop a page's data fetching from starting. Data functions call
 * this first and skip the query for non-admins (RLS would block it anyway;
 * this avoids the wasted, error-logging round trip).
 */
export async function isAdmin() {
  return (await getAdminSession()).status === "admin";
}
