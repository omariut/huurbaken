import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/site/container";
import { PageHero } from "@/components/site/page-hero";
import { Photo } from "@/components/site/photo";
import { Reveal } from "@/components/site/reveal";
import { FinalCta } from "@/components/site/sections/final-cta";
import { photos } from "@/lib/images";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({
    locale: await getLocale(),
    href: "/how-it-works",
    title: t("howItWorksTitle"),
    description: t("howItWorksDescription"),
  });
}

const steps = [1, 2, 3, 4, 5] as const;

export default async function HowItWorksPage() {
  const t = await getTranslations("HowItWorksPage");

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <section className="py-16 sm:py-20">
        <Container className="grid gap-12 lg:grid-cols-[1.4fr_1fr]">
          <ol className="relative space-y-8 border-l-2 border-stone-200 pl-8">
            {steps.map((n) => (
              <Reveal key={n}>
                <li className="relative">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[3.05rem] flex size-9 items-center justify-center rounded-full bg-navy font-heading font-semibold text-amber"
                  >
                    {n}
                  </span>
                  <p className="text-sm font-semibold uppercase tracking-wide text-brick">{t(`s${n}Time`)}</p>
                  <h2 className="mt-1 text-2xl">{t(`s${n}Title`)}</h2>
                  <p className="mt-2 max-w-prose">{t(`s${n}Body`)}</p>
                </li>
              </Reveal>
            ))}
          </ol>
          <div className="space-y-6 lg:sticky lg:top-8 lg:self-start">
            <Photo photo={photos.keys} alt={t("imageAlt")} sizes="(min-width: 1024px) 35vw, 100vw" className="aspect-[4/3]" />
            <div className="rounded-2xl bg-navy p-6 text-stone">
              <h2 className="text-2xl text-stone">{t("tenantsTitle")}</h2>
              <p className="mt-2 text-stone/85">{t("tenantsBody")}</p>
            </div>
          </div>
        </Container>
      </section>
      <FinalCta />
    </>
  );
}
