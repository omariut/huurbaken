import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({
    locale: await getLocale(),
    href: "/imprint",
    title: t("imprintTitle"),
    description: t("imprintDescription"),
  });
}

export default async function ImprintPage() {
  const t = await getTranslations("ImprintPage");
  const tFooter = await getTranslations("Footer");

  const rows = [
    { title: t("representedTitle"), body: t("represented") },
    { title: tFooter("contactHeading"), body: `${tFooter("email")} · ${tFooter("phone")}` },
    { title: t("registerTitle"), body: t("register") },
    { title: t("vatTitle"), body: t("vat") },
    { title: t("responsibleTitle"), body: t("responsible") },
    { title: t("disputeTitle"), body: t("dispute") },
  ];

  return (
    <>
      <PageHero title={t("title")} />
      <section className="py-14">
        <Container className="max-w-3xl space-y-8">
          <p className="rounded-xl border border-amber/60 bg-amber/10 p-4 text-sm text-ink">{t("notice")}</p>
          <section className="space-y-2">
            <h2 className="text-2xl">{t("providerTitle")}</h2>
            <address className="not-italic">
              {t("company")}
              <br />
              {tFooter("addressStreet")}
              <br />
              {tFooter("addressCity")}
            </address>
          </section>
          <dl className="space-y-6">
            {rows.map((r) => (
              <div key={r.title} className="space-y-1">
                <dt className="font-heading text-xl font-semibold text-navy">{r.title}</dt>
                <dd>{r.body}</dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>
    </>
  );
}
