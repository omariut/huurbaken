import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({
    locale: await getLocale(),
    href: "/privacy",
    title: t("privacyTitle"),
    description: t("privacyDescription"),
  });
}

const sections = ["controller", "data", "purpose", "legalBasis", "retention", "sharing", "cookies", "rights"] as const;

export default async function PrivacyPage() {
  const t = await getTranslations("PrivacyPage");

  return (
    <>
      <PageHero title={t("title")} intro={t("updated")} />
      <section className="py-14">
        <Container className="max-w-3xl space-y-8">
          <p className="rounded-xl border border-amber/60 bg-amber/10 p-4 text-sm text-ink">{t("notice")}</p>
          {sections.map((s) => (
            <section key={s} className="space-y-2">
              <h2 className="text-2xl">{t(`${s}.title`)}</h2>
              <p>{t(`${s}.body`)}</p>
            </section>
          ))}
        </Container>
      </section>
    </>
  );
}
