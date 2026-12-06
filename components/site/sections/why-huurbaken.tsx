import { CheckIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Container } from "../container";
import { Reveal } from "../reveal";

const points = [1, 2, 3, 4] as const;
const stats = [1, 2, 3, 4] as const;

export async function WhyHuurbaken() {
  const t = await getTranslations("Home.why");

  return (
    <section
      aria-labelledby="why-heading"
      className="bg-navy py-16 text-stone sm:py-24 [--ring:var(--color-amber)]"
    >
      <Container className="grid gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="space-y-8">
          <div className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-wider text-amber">{t("eyebrow")}</p>
            <h2 id="why-heading" className="text-balance text-3xl text-stone sm:text-4xl">
              {t("title")}
            </h2>
          </div>
          <ul className="space-y-6">
            {points.map((n) => (
              <li key={n} className="flex gap-4">
                <span className="mt-1 flex size-6 shrink-0 items-center justify-center rounded-full bg-amber text-navy">
                  <CheckIcon aria-hidden="true" className="size-4" strokeWidth={3} />
                </span>
                <div className="space-y-1">
                  <h3 className="font-sans text-lg font-semibold text-stone">{t(`point${n}Title`)}</h3>
                  <p className="text-stone/80">{t(`point${n}Body`)}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <dl className="grid grid-cols-2 gap-4 self-center">
          {stats.map((n, i) => (
            // A <div> grouping one dt/dd pair is valid inside <dl>.
            <Reveal key={n} delay={i * 0.08} className="flex h-full flex-col gap-2 rounded-2xl bg-navy-700 p-6">
                <dt className="order-2 text-sm text-stone/80">{t(`stat${n}Label`)}</dt>
                <dd className="order-1 font-heading text-4xl font-semibold text-amber sm:text-5xl">
                  {t(`stat${n}Value`)}
                </dd>
            </Reveal>
          ))}
        </dl>
      </Container>
    </section>
  );
}
