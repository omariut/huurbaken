import type { Metadata } from "next";
import { getLocale, getTranslations } from "next-intl/server";
import { FaqPreview } from "@/components/site/sections/faq-preview";
import { FinalCta } from "@/components/site/sections/final-cta";
import { Hero } from "@/components/site/sections/hero";
import { HowItWorksSteps } from "@/components/site/sections/how-it-works-steps";
import { Testimonials } from "@/components/site/sections/testimonials";
import { WhatWeBuySection } from "@/components/site/sections/what-we-buy-section";
import { WhyHuurbaken } from "@/components/site/sections/why-huurbaken";
import { localeAlternates } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const t = await getTranslations("Metadata");
  // Home keeps the layout's default title ("Huurbaken | …"), so only
  // description and alternates are set here.
  return { description: t("siteDescription"), alternates: localeAlternates(locale, "/") };
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorksSteps />
      <WhatWeBuySection />
      <WhyHuurbaken />
      <Testimonials />
      <FaqPreview />
      <FinalCta />
    </>
  );
}
