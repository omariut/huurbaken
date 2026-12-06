import { type NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { createServerClient } from "@supabase/ssr";
import { routing } from "./i18n/routing";

const intlMiddleware = createMiddleware(routing);

// Next allows a single proxy, so locale routing and the Supabase session
// refresh share this function.
export default async function proxy(request: NextRequest) {
  // 1. next-intl decides redirects (/ → /nl) and sets the locale cookie.
  const response = intlMiddleware(request);

  // 2. Only admin routes need a session. Skipping public pages keeps them
  //    fast and fully static (no auth round-trip per visit).
  if (!/^\/(nl|en)\/admin(\/|$)/.test(request.nextUrl.pathname)) return response;

  // Supabase access tokens expire after an hour. Server Components can't
  // write cookies, so the refresh happens here: read the cookies from the
  // request, and copy any refreshed ones onto the response.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll: (cookiesToSet) => {
          for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
          for (const { name, value, options } of cookiesToSet) {
            response.cookies.set(name, value, options);
          }
        },
      },
    },
  );
  // getClaims() validates the JWT and triggers a refresh when it's expired.
  await supabase.auth.getClaims();

  return response;
}

export const config = {
  // Skip API routes, Next internals, Vercel internals and any path
  // with a dot (static files like favicon.ico, images).
  matcher: "/((?!api|trpc|_next|_vercel|.*\\..*).*)",
};
