"use client";

import { Fragment, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

function LanguageLinks({ query }: { query: Record<string, string> }) {
  const t = useTranslations("LanguageSwitch");
  const tName = useTranslations("LocaleNames");
  const activeLocale = useLocale();
  // Path without the locale prefix: on /nl/faq this is "/faq".
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")}>
      <ul className="flex items-center gap-1 text-sm">
        {routing.locales.map((locale, i) => {
          const isActive = locale === activeLocale;
          return (
            <Fragment key={locale}>
              {i > 0 && (
                <li aria-hidden="true" className="opacity-50">
                  |
                </li>
              )}
              <li>
                <Link
                  href={{ pathname, query }}
                  locale={locale}
                  hrefLang={locale}
                  lang={locale}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "rounded px-2 py-1 uppercase underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring",
                    isActive ? "font-bold underline" : "opacity-70",
                  )}
                >
                  {locale}
                  {/* Visible code stays in the accessible name (WCAG 2.5.3). */}
                  <span className="sr-only"> ({tName(locale)})</span>
                </Link>
              </li>
            </Fragment>
          );
        })}
      </ul>
    </nav>
  );
}

// Carries the query string (e.g. the form's ?step=3) to the other language.
function LanguageLinksWithQuery() {
  const searchParams = useSearchParams();
  return <LanguageLinks query={Object.fromEntries(searchParams.entries())} />;
}

// useSearchParams() needs a Suspense boundary on prerendered pages; the
// fallback renders the same links without the query string.
export function LanguageSwitch() {
  return (
    <Suspense fallback={<LanguageLinks query={{}} />}>
      <LanguageLinksWithQuery />
    </Suspense>
  );
}
