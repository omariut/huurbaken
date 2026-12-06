import "server-only";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { createServerClient } from "@supabase/ssr";
import type { Database } from "./database.types";

/**
 * Supabase client for Server Components, Server Actions and Route Handlers,
 * acting as the signed-in user (session from cookies). RLS applies.
 */
export async function createClient() {
  const cookieStore = await cookies();
  // Supabase reads the clock (JWT expiry) and talks to the network. io()
  // tells Next this is request-time work, so it isn't attempted during
  // (runtime) prerendering, where reading the current time is an error.
  await io();

  return createServerClient<Database>(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => cookieStore.getAll(),
        setAll: (cookiesToSet) => {
          try {
            for (const { name, value, options } of cookiesToSet) {
              cookieStore.set(name, value, options);
            }
          } catch {
            // Server Components can't set cookies. Safe to ignore: the proxy
            // refreshes the session cookie on every request.
          }
        },
      },
    },
  );
}
