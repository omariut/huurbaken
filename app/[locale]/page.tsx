import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";

// Temporary page to verify i18n routing. Replaced by the real home page later.
export default async function TestPage() {
  const t = await getTranslations("TestPage");
  const tLocale = await getTranslations("LocaleNames");

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <nav className="flex gap-4">
        {routing.locales.map((locale) => (
          <Link
            key={locale}
            href="/"
            locale={locale}
            className="underline underline-offset-4"
          >
            {tLocale(locale)}
          </Link>
        ))}
      </nav>
    </main>
  );
}
