import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { legalNav, primaryNav } from "@/lib/site-nav";
import { Logo } from "./logo";

export async function SiteFooter() {
  const t = await getTranslations("Footer");
  const tNav = await getTranslations("Nav");
  const linkClass =
    "rounded-sm text-stone/80 outline-none hover:text-stone hover:underline underline-offset-4 focus-visible:ring-2 focus-visible:ring-ring";

  return (
    <footer className="bg-navy text-stone [--ring:var(--color-amber)]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Logo variant="light" />
          <p className="max-w-xs text-sm text-stone/80">{t("tagline")}</p>
        </div>

        <nav aria-labelledby="footer-explore">
          <h2 id="footer-explore" className="mb-3 font-sans text-sm font-semibold uppercase tracking-wide text-amber">
            {t("exploreHeading")}
          </h2>
          <ul className="space-y-2 text-sm">
            {primaryNav.map(({ href, key }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {tNav(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-legal">
          <h2 id="footer-legal" className="mb-3 font-sans text-sm font-semibold uppercase tracking-wide text-amber">
            {t("legalHeading")}
          </h2>
          <ul className="space-y-2 text-sm">
            {legalNav.map(({ href, key }) => (
              <li key={href}>
                <Link href={href} className={linkClass}>
                  {tNav(key)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="mb-3 font-sans text-sm font-semibold uppercase tracking-wide text-amber">
            {t("contactHeading")}
          </h2>
          <address className="space-y-2 text-sm not-italic text-stone/80">
            <p>
              {t("addressStreet")}
              <br />
              {t("addressCity")}
            </p>
            <p>
              <a href={`mailto:${t("email")}`} className={linkClass}>
                {t("email")}
              </a>
            </p>
            <p>
              <a href={`tel:${t("phone").replace(/\s/g, "")}`} className={linkClass}>
                {t("phone")}
              </a>
            </p>
          </address>
        </div>
      </div>

      <div className="border-t border-stone/15">
        <div className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-5 text-xs text-stone/70 sm:flex-row sm:justify-between sm:px-6">
          <p>{t("copyright")}</p>
          <p>{t("fictional")}</p>
        </div>
      </div>
    </footer>
  );
}
