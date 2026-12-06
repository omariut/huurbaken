import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { photos } from "@/lib/images";
import { Button } from "@/components/ui/button";
import { Container } from "../container";
import { Photo } from "../photo";

export async function FinalCta() {
  const t = await getTranslations("Home.finalCta");
  const tHeader = await getTranslations("Header");

  return (
    <section aria-labelledby="final-cta-heading" className="bg-white py-16 sm:py-24">
      <Container>
        <div className="grid overflow-hidden rounded-3xl bg-navy text-stone lg:grid-cols-2 [--ring:var(--color-amber)]">
          <div className="space-y-6 p-8 sm:p-12">
            <h2 id="final-cta-heading" className="text-balance text-3xl text-stone sm:text-4xl">
              {t("title")}
            </h2>
            <p className="text-lg text-stone/85">{t("body")}</p>
            <div className="flex flex-col items-start gap-4">
              <Button asChild variant="cta" size="lg" className="h-12 px-6 text-base">
                <Link href="/get-an-offer">{tHeader("cta")}</Link>
              </Button>
              <Link
                href="/how-it-works"
                className="rounded-sm text-stone/85 underline underline-offset-4 outline-none hover:text-stone focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t("secondary")}
              </Link>
            </div>
          </div>
          <Photo
            photo={photos.canal}
            alt={t("imageAlt")}
            sizes="(min-width: 1024px) 40vw, 100vw"
            className="min-h-64 rounded-none"
          />
        </div>
      </Container>
    </section>
  );
}
