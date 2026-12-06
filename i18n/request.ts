import { locale as rootLocale } from "next/root-params";
import { notFound } from "next/navigation";
import { getRequestConfig } from "next-intl/server";
import { hasLocale } from "next-intl";
import { routing } from "./routing";

export default getRequestConfig(async ({ locale }) => {
  // `locale` is only set when a caller overrides it explicitly,
  // e.g. getTranslations({ locale: "en" }) when rendering an email.
  if (!locale) {
    const segment = await rootLocale();
    // [locale] matches any first path segment (e.g. /robots.txt),
    // so anything not in our list must 404 rather than render.
    if (!hasLocale(routing.locales, segment)) notFound();
    locale = segment;
  }

  return {
    locale,
    // Fixed zone so server and browser format dates identically (the
    // business operates in NL/DE; avoids hydration mismatches).
    timeZone: "Europe/Amsterdam",
    messages: (await import(`../messages/${locale}.json`)).default,
  };
});
