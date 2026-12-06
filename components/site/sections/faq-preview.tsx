import { ArrowRightIcon } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Container } from "../container";
import { SectionHeading } from "../section-heading";
import { FaqList } from "./faq-list";

export async function FaqPreview() {
  const t = await getTranslations("Home.faqPreview");

  return (
    <section aria-labelledby="faq-heading" className="bg-stone py-16 sm:py-24">
      <Container className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
        <div className="space-y-6">
          <SectionHeading id="faq-heading" eyebrow={t("eyebrow")} title={t("title")} />
          <Link
            href="/faq"
            className="inline-flex items-center gap-2 rounded-sm font-semibold text-navy underline-offset-4 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
          >
            {t("link")}
            <ArrowRightIcon aria-hidden="true" className="size-4" />
          </Link>
        </div>
        <FaqList ids={["tenants", "cost", "speed", "obligation"]} />
      </Container>
    </section>
  );
}
