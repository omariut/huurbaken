import { ArrowRightIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "../container";
import { SectionHeading } from "../section-heading";
import { PropertyTypeGrid } from "./property-type-grid";

export async function WhatWeBuySection() {
  const t = await getTranslations("Home.whatWeBuy");

  return (
    <section aria-labelledby="buy-heading" className="bg-stone py-16 sm:py-24">
      <Container className="space-y-10">
        <SectionHeading id="buy-heading" eyebrow={t("eyebrow")} title={t("title")} intro={t("intro")} />
        <PropertyTypeGrid />
        <Link
          href="/what-we-buy"
          className="inline-flex items-center gap-2 rounded-sm font-semibold text-navy underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t("link")}
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </Link>
      </Container>
    </section>
  );
}
