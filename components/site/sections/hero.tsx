import { getLocale, getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { photos } from "@/lib/images";
import { propertyTypes } from "@/lib/lead-options";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Container } from "../container";
import { Photo } from "../photo";

export async function Hero() {
  const t = await getTranslations("Home.hero");
  const tType = await getTranslations("PropertyType");
  const locale = await getLocale();
  // A plain GET form: works without JavaScript and lands on
  // /get-an-offer?postcode=…&type=…, which the form page reads to prefill.
  const action = getPathname({ href: "/get-an-offer", locale });

  return (
    <section className="relative overflow-hidden bg-stone">
      <Container className="grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.1fr_1fr] lg:gap-14 lg:py-24">
        <div className="space-y-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-brick-700">
            {t("eyebrow")}
          </p>
          <h1 className="text-balance text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
            {t("title")}
          </h1>
          <p className="max-w-xl text-pretty text-lg sm:text-xl">{t("subline")}</p>

          <form
            action={action}
            method="get"
            className="max-w-xl space-y-4 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-6"
          >
            <p className="font-heading text-lg font-semibold text-navy">{t("formTitle")}</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {/* Inputs nested in their <label>: an implicit association needs no
                  id, so hidden copies of this page (Activity) can't collide. */}
              <label className="space-y-1.5">
                <span className="block text-sm font-medium text-ink">{t("postcodeLabel")}</span>
                <Input
                  name="postcode"
                  autoComplete="postal-code"
                  placeholder={t("postcodePlaceholder")}
                  className="h-11 text-base"
                  maxLength={10}
                />
              </label>
              <label className="space-y-1.5">
                <span className="block text-sm font-medium text-ink">{t("typeLabel")}</span>
                {/* Native select: no JS needed, best mobile picker. */}
                <select
                  name="type"
                  defaultValue=""
                  className="h-11 w-full rounded-lg border border-input bg-white px-3 text-base text-ink outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="" disabled>
                    {t("typePlaceholder")}
                  </option>
                  {propertyTypes.map((type) => (
                    <option key={type} value={type}>
                      {tType(type)}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <Button type="submit" variant="cta" size="lg" className="h-12 w-full text-base">
              {t("submit")}
            </Button>
            <p className="text-center text-sm">{t("reassurance")}</p>
          </form>
        </div>

        <Photo
          photo={photos.hero}
          alt={t("imageAlt")}
          priority
          sizes="(min-width: 1024px) 45vw, 100vw"
          className="aspect-[4/3] lg:aspect-[4/5]"
        />
      </Container>
    </section>
  );
}
