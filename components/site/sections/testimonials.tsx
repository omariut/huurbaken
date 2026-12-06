import { getTranslations } from "next-intl/server";
import { Container } from "../container";
import { Reveal } from "../reveal";
import { SectionHeading } from "../section-heading";

const items = [1, 2, 3] as const;

export async function Testimonials() {
  const t = await getTranslations("Home.testimonials");

  return (
    <section aria-labelledby="testimonials-heading" className="bg-white py-16 sm:py-24">
      <Container className="space-y-10">
        <SectionHeading id="testimonials-heading" eyebrow={t("eyebrow")} title={t("title")} />
        <ul className="grid gap-6 md:grid-cols-3">
          {items.map((n, i) => (
            <Reveal key={n} delay={i * 0.08}>
              <li className="h-full">
                <figure className="flex h-full flex-col justify-between gap-6 rounded-2xl border border-stone-200 bg-stone p-6">
                  <blockquote className="font-heading text-lg leading-snug text-navy">
                    <p>“{t(`t${n}Quote`)}”</p>
                  </blockquote>
                  <figcaption className="text-sm">
                    <span className="block font-semibold text-ink">{t(`t${n}Name`)}</span>
                    {t(`t${n}Meta`)}
                  </figcaption>
                </figure>
              </li>
            </Reveal>
          ))}
        </ul>
        <p className="text-sm italic">{t("disclaimer")}</p>
      </Container>
    </section>
  );
}
