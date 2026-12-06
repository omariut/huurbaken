import type { Metadata } from "next";
import { Fraunces, Manrope } from "next/font/google";
import { locale as rootLocale } from "next/root-params";
import { notFound } from "next/navigation";
import { hasLocale, NextIntlClientProvider } from "next-intl";
import { routing } from "@/i18n/routing";
import { LanguageSwitch } from "@/components/site/language-switch";
import "../globals.css";

// Both are variable fonts: one file covers every weight we use
// (Fraunces 600/700, Manrope 400–700), so no weight list is needed.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Huurbaken",
};

// Required with cacheComponents: every root param needs at least one
// known value at build time. This also prerenders /nl and /en statically.
export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
}: LayoutProps<"/[locale]">) {
  const locale = await rootLocale();
  if (!hasLocale(routing.locales, locale)) notFound();

  return (
    <html
      lang={locale}
      className={`${fraunces.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <NextIntlClientProvider>
          {/* Temporary placement until the site header exists. */}
          <div className="flex justify-end p-4">
            <LanguageSwitch />
          </div>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
