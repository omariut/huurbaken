"use client";

import { Fragment } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { cn } from "@/lib/utils";

export function LanguageSwitch() {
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
                  href={pathname}
                  locale={locale}
                  hrefLang={locale}
                  lang={locale}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "rounded px-2 py-1 uppercase underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-current",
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
