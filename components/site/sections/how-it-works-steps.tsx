import { ArrowRightIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "../container";
import { Reveal } from "../reveal";
import { SectionHeading } from "../section-heading";

const steps = [1, 2, 3] as const;

export async function HowItWorksSteps() {
  const t = await getTranslations("Home.howItWorks");

  return (
    <section aria-labelledby="how-heading" className="bg-white py-16 sm:py-24">
      <Container className="space-y-12">
        <SectionHeading id="how-heading" eyebrow={t("eyebrow")} title={t("title")} />
        <ol className="grid gap-6 md:grid-cols-3">
          {steps.map((n, i) => (
            <Reveal key={n} delay={i * 0.08}>
              <li className="h-full space-y-3 rounded-2xl border border-stone-200 bg-stone p-6">
                <span
                  aria-hidden="true"
                  className="flex size-10 items-center justify-center rounded-full bg-navy font-heading text-lg font-semibold text-amber"
                >
                  {n}
                </span>
                <h3 className="text-xl">{t(`step${n}Title`)}</h3>
                <p>{t(`step${n}Body`)}</p>
              </li>
            </Reveal>
          ))}
        </ol>
        <Link
          href="/how-it-works"
          className="inline-flex items-center gap-2 rounded-sm font-semibold text-navy underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {t("link")}
          <ArrowRightIcon aria-hidden="true" className="size-4" />
        </Link>
      </Container>
    </section>
  );
}
