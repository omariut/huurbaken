import type { MetadataRoute } from "next";
import { getPathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/metadata";

// Public, indexable pages only (no admin, thank-you or styleguide).
const pages = ["/", "/how-it-works", "/what-we-buy", "/about", "/faq", "/get-an-offer", "/privacy", "/imprint"] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = siteUrl();
  const abs = (href: (typeof pages)[number], locale: string) =>
    new URL(getPathname({ href, locale }), base).toString();

  // One entry per locale, each listing all language versions, so search
  // engines understand /nl/faq and /en/faq are translations.
  return pages.flatMap((href) =>
    routing.locales.map((locale) => ({
      url: abs(href, locale),
      changeFrequency: href === "/" ? "weekly" : "monthly",
      priority: href === "/" ? 1 : href === "/get-an-offer" ? 0.9 : 0.6,
      alternates: {
        languages: {
          ...Object.fromEntries(routing.locales.map((l) => [l, abs(href, l)])),
          "x-default": abs(href, routing.defaultLocale),
        },
      },
    })),
  );
}
