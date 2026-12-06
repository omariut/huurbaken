import { getTranslations } from "next-intl/server";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const faqIds = [
  "tenants",
  "cost",
  "speed",
  "obligation",
  "condition",
  "price",
  "countries",
  "data",
] as const;

export async function FaqList({
  ids = faqIds,
  headingLevel = 3,
}: {
  ids?: readonly (typeof faqIds)[number][];
  headingLevel?: 2 | 3;
}) {
  const t = await getTranslations("Faq.items");

  return (
    <Accordion type="single" collapsible className="rounded-2xl border border-stone-200 bg-white px-5">
      {ids.map((id) => (
        <AccordionItem key={id} value={id}>
          <AccordionTrigger headingLevel={headingLevel} className="py-5 text-left text-base font-semibold text-ink">
            {t(`${id}.q`)}
          </AccordionTrigger>
          <AccordionContent className="pb-5 text-base text-slate">{t(`${id}.a`)}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
