import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import { LanguageSwitch } from "./language-switch";
import { Logo } from "./logo";
import { MobileNav } from "./mobile-nav";
import { NavLinks } from "./nav-links";

export async function SiteHeader() {
  const t = await getTranslations("Header");

  return (
    // The global focus ring is navy, invisible on this navy bar, so it is
    // re-scoped to amber here. Sheet content portals out and keeps navy.
    <header className="bg-navy text-stone [--ring:var(--color-amber)]">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-amber focus:px-4 focus:py-2 focus:font-semibold focus:text-navy"
      >
        {t("skipToContent")}
      </a>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-4 sm:px-6 lg:h-20">
        <Link
          href="/"
          aria-label={t("homeLabel")}
          className="rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <Logo variant="light" />
        </Link>

        <nav aria-label={t("primaryNav")} className="hidden lg:block">
          <NavLinks
            className="flex items-center gap-7 text-[0.95rem] font-medium"
            linkClassName="text-stone/85 hover:text-stone"
          />
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden lg:block">
            <LanguageSwitch />
          </div>
          <Button asChild variant="cta" size="lg" className="hidden h-10 px-4 sm:inline-flex">
            <Link href="/get-an-offer">{t("cta")}</Link>
          </Button>
          <div className="lg:hidden">
            <MobileNav />
          </div>
        </div>
      </div>
    </header>
  );
}
