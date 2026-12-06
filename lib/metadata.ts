import type { Metadata } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

type Href = Parameters<typeof getPathname>[0]["href"];

// Public site URL for absolute links (canonical, hreflang, OG, sitemap).
// Vercel sets VERCEL_PROJECT_PRODUCTION_URL; override with SITE_URL.
export function siteUrl(): URL {
  const host =
    process.env.SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : "http://localhost:3000");
  return new URL(host);
}

/** canonical + hreflang alternates for a page that exists in every locale. */
export function localeAlternates(locale: string, href: Href): Metadata["alternates"] {
  const languages = Object.fromEntries(
    routing.locales.map((l) => [l, getPathname({ href, locale: l })]),
  );
  return {
    canonical: getPathname({ href, locale }),
    languages: { ...languages, "x-default": getPathname({ href, locale: routing.defaultLocale }) },
  };
}

export function pageMetadata(opts: {
  locale: string;
  href: Href;
  title: string;
  description?: string;
  noindex?: boolean;
}): Metadata {
  return {
    title: opts.title,
    description: opts.description,
    alternates: localeAlternates(opts.locale, opts.href),
    // A page's openGraph object replaces the parent's entirely (shallow
    // merge), so the locale's generated OG image must be listed again here.
    openGraph: {
      title: opts.title,
      description: opts.description,
      locale: opts.locale,
      images: [{ url: `/${opts.locale}/opengraph-image`, width: 1200, height: 630 }],
    },
    ...(opts.noindex && { robots: { index: false, follow: false } }),
  };
}
