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
    href: "/about",
    title: t("aboutTitle"),
    description: t("aboutDescription"),
  });
}

const values = [1, 2, 3] as const;

export default async function AboutPage() {
  const t = await getTranslations("AboutPage");

  return (
    <>
      <PageHero eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
      <section className="py-16 sm:py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div className="space-y-4">
            <h2 className="text-3xl">{t("storyTitle")}</h2>
            <p className="text-lg">{t("story1")}</p>
            <p className="text-lg">{t("story2")}</p>
          </div>
          <Photo photo={photos.livingRoom} alt={t("imageAlt")} sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-[4/3]" />
        </Container>
      </section>
      <section className="bg-white py-16 sm:py-20">
        <Container className="space-y-8">
          <h2 className="text-3xl">{t("valuesTitle")}</h2>
          <ul className="grid gap-6 md:grid-cols-3">
            {values.map((n, i) => (
              <Reveal key={n} delay={i * 0.08}>
                <li className="h-full rounded-2xl border border-stone-200 bg-stone p-6">
                  <h3 className="text-xl">{t(`v${n}Title`)}</h3>
                  <p className="mt-2">{t(`v${n}Body`)}</p>
                </li>
              </Reveal>
            ))}
          </ul>
          <p className="rounded-xl border border-amber/60 bg-amber/10 p-4 text-sm text-ink">{t("fictional")}</p>
        </Container>
      </section>
      <FinalCta />
    </>
  );
}
