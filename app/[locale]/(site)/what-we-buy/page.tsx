import type { Metadata } from "next";
import { CheckIcon } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";
import { Photo } from "@/components/site/photo";
import { FinalCta } from "@/components/site/sections/final-cta";
import { PropertyTypeGrid } from "@/components/site/sections/property-type-grid";
import { photos } from "@/lib/images";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({
    locale: await getLocale(),
    href: "/what-we-buy",
    title: t("whatWeBuyTitle"),
    description: t("whatWeBuyDescription"),
  });
}

const situations = ["retire", "inherit", "maintenance", "regulation", "reinvest", "partial"] as const;
const criteria = ["location", "status", "condition", "size"] as const;

export default async function WhatWeBuyPage() {
  const t = await getTranslations("WhatWeBuyPage");

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <section aria-labelledby="types-heading" className="py-16 sm:py-20">
        <Container className="space-y-8">
          <h2 id="types-heading" className="text-3xl">{t("typesTitle")}</h2>
          <PropertyTypeGrid />
        </Container>
      </section>
      <section className="bg-white py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-2">
          <div className="space-y-6">
            <h2 className="text-3xl">{t("situationsTitle")}</h2>
            <ul className="space-y-3">
              {situations.map((s) => (
                <li key={s} className="flex gap-3">
                  <CheckIcon aria-hidden="true" className="mt-1 size-5 shrink-0 text-success" />
                  <span>{t(`situations.${s}`)}</span>
                </li>
              ))}
            </ul>
            <div className="rounded-2xl border border-stone-200 bg-stone p-6">
              <h2 className="text-2xl">{t("criteriaTitle")}</h2>
              <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                {criteria.map((c) => (
                  <li key={c} className="flex gap-2 text-[0.95rem]">
                    <span aria-hidden="true" className="mt-2 size-1.5 shrink-0 rounded-full bg-amber" />
                    {t(`criteria.${c}`)}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <Photo photo={photos.building} alt={t("imageAlt")} sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-[4/3] lg:aspect-auto lg:min-h-full" />
        </Container>
      </section>
      <FinalCta />
    </>
  );
}
