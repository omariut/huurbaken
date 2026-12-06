import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "@/components/site/container";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import { Button } from "@/components/ui/button";

// Rendered for notFound() anywhere under [locale], in the visitor's
// language, with the normal header and footer so they can navigate on.
export default async function LocaleNotFound() {
  const t = await getTranslations("NotFound");

  return (
    <>
      <title>{`${t("metaTitle")} | Huurbaken`}</title>
      <meta name="robots" content="noindex" />
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex flex-1 items-center py-20 outline-none">
        <Container className="max-w-2xl space-y-6 text-center">
          <p className="font-heading text-6xl font-bold text-amber">{t("eyebrow")}</p>
          <h1 className="text-balance text-4xl">{t("title")}</h1>
          <p className="text-lg">{t("body")}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="h-11 px-5">
              <Link href="/">{t("home")}</Link>
            </Button>
            <Button asChild variant="cta" size="lg" className="h-11 px-5">
              <Link href="/get-an-offer">{t("offer")}</Link>
            </Button>
          </div>
        </Container>
      </main>
      <SiteFooter />
    </>
  );
}
