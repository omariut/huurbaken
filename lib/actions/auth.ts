"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { getPathname } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/server";

const signInSchema = z.object({
  email: z.email(),
  password: z.string().min(1).max(200),
  locale: z.enum(["nl", "en"]),
});

// The email is echoed back so the field keeps its value after an error
// (React resets uncontrolled forms when a server action finishes).
export type SignInState = { error: "invalid" | "error"; email: string } | null;

export async function signIn(_prev: SignInState, formData: FormData): Promise<SignInState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  const typedEmail = String(formData.get("email") ?? "").slice(0, 254);
  if (!parsed.success) return { error: "invalid", email: typedEmail };
  const { email, password, locale } = parsed.data;

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    // Same message for wrong email and wrong password: don't reveal which
    // accounts exist.
    return { error: error.status === 400 ? "invalid" : "error", email };
  }
  redirect(getPathname({ href: "/admin", locale }));
}

export async function signOut(locale: "nl" | "en") {
  const supabase = await createClient();
  // "local": end this browser's session only. The default ("global")
  // would also sign the admin out on every other device.
  await supabase.auth.signOut({ scope: "local" });
  redirect(getPathname({ href: "/admin/login", locale }));
}
