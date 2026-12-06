import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";
import { FaqList } from "@/components/site/sections/faq-list";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({
    locale: await getLocale(),
    href: "/faq",
    title: t("faqTitle"),
    description: t("faqDescription"),
  });
}

export default async function FaqPage() {
  const t = await getTranslations("FaqPage");
  const tFooter = await getTranslations("Footer");

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <section className="py-16 sm:py-20">
        <Container className="max-w-3xl space-y-8">
          <FaqList headingLevel={2} />
          <Button asChild variant="outline" size="lg" className="h-11 px-5">
            <a href={`mailto:${tFooter("email")}`}>{t("contactCta")}</a>
          </Button>
        </Container>
      </section>
    </>
  );
}
