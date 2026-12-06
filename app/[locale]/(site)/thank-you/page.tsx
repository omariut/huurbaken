import type { Metadata } from "next";
import { CircleCheckIcon } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { ClearLeadDraft } from "@/components/forms/clear-lead-draft";
import { Container } from "@/components/site/container";
import { Button } from "@/components/ui/button";
import { pageMetadata } from "@/lib/metadata";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({
    locale: await getLocale(),
    href: "/thank-you",
    title: t("thankYouTitle"),
    noindex: true,
  });
}

const next = [1, 2, 3] as const;

export default async function ThankYouPage() {
  const t = await getTranslations("ThankYouPage");

  return (
    <section className="flex flex-1 items-center py-16 sm:py-24">
      <ClearLeadDraft />
      <Container className="max-w-2xl space-y-8 text-center">
        <CircleCheckIcon aria-hidden="true" className="mx-auto size-14 text-success" />
        <h1 className="text-balance text-4xl">{t("title")}</h1>
        <p className="text-lg">{t("body")}</p>
        <div className="rounded-2xl border border-stone-200 bg-white p-6 text-left">
          <h2 className="text-xl">{t("nextTitle")}</h2>
          <ol className="mt-4 space-y-3">
            {next.map((n) => (
              <li key={n} className="flex items-center gap-3">
                <span aria-hidden="true" className="flex size-7 shrink-0 items-center justify-center rounded-full bg-navy text-sm font-semibold text-amber">
                  {n}
                </span>
                {t(`next${n}`)}
              </li>
            ))}
          </ol>
        </div>
        <Button asChild variant="outline" size="lg" className="h-11 px-5">
          <Link href="/">{t("backHome")}</Link>
        </Button>
      </Container>
    </section>
  );
}
