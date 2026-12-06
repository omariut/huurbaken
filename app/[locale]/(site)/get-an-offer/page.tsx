import type { Metadata } from "next";
import { Suspense } from "react";
import { CheckIcon, LockIcon } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Container } from "@/components/site/container";
import { LeadForm } from "@/components/forms/lead-form";
import { propertyTypes, type PropertyType } from "@/lib/lead-options";
import { pageMetadata } from "@/lib/metadata";
import { leadSteps, type LeadFormInput } from "@/lib/validation/lead";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return pageMetadata({
    locale: await getLocale(),
    href: "/get-an-offer",
    title: t("getOfferTitle"),
    description: t("getOfferDescription"),
  });
}

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

// Reading searchParams makes this part request-time, so it lives inside
// <Suspense>: the rest of the page is still prerendered as a static shell.
async function LeadFormWithParams({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const initialValues: Partial<LeadFormInput> = {};

  const postcode = first(params.postcode)?.trim().slice(0, 10);
  if (postcode) {
    initialValues.postcode = postcode;
    // A five-digit postcode can only be German; default stays NL.
    if (/^\d{5}$/.test(postcode)) initialValues.country = "DE";
  }
  const type = first(params.type);
  if (type && (propertyTypes as readonly string[]).includes(type)) {
    initialValues.propertyType = type as PropertyType;
  }
  const step = Number(first(params.step));
  const initialStep = Number.isInteger(step) && step >= 1 && step <= leadSteps.length ? step - 1 : 0;

  return <LeadForm initialValues={initialValues} initialStep={initialStep} />;
}

function FormSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-6">
      <div className="h-8 animate-pulse rounded-lg bg-stone-200" />
      <div className="h-40 animate-pulse rounded-xl bg-stone-200" />
      <div className="h-24 animate-pulse rounded-xl bg-stone-200" />
    </div>
  );
}

const asidePoints = [1, 2, 3, 4] as const;

export default async function GetAnOfferPage({ searchParams }: { searchParams: SearchParams }) {
  const t = await getTranslations("LeadForm");

  return (
    <section className="py-10 sm:py-16">
      <Container className="grid gap-10 lg:grid-cols-[1.7fr_1fr] lg:gap-14">
        <div className="space-y-8">
          <header className="space-y-3">
            <p className="text-sm font-semibold uppercase tracking-wider text-brick-700">{t("eyebrow")}</p>
            <h1 className="text-balance text-4xl sm:text-5xl">{t("title")}</h1>
            <p className="max-w-2xl text-lg">{t("intro")}</p>
          </header>
          <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm sm:p-8">
            <Suspense fallback={<FormSkeleton />}>
              <LeadFormWithParams searchParams={searchParams} />
            </Suspense>
          </div>
        </div>
        <aside className="space-y-4 lg:pt-36">
          <div className="rounded-2xl bg-navy p-6 text-stone">
            <h2 className="text-xl text-stone">{t("aside.title")}</h2>
            <ul className="mt-4 space-y-3">
              {asidePoints.map((n) => (
                <li key={n} className="flex gap-3">
                  <CheckIcon aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-amber" />
                  {t(`aside.p${n}`)}
                </li>
              ))}
            </ul>
          </div>
          <p className="flex gap-2 px-1 text-sm">
            <LockIcon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
            {t("aside.privacy")}
          </p>
        </aside>
      </Container>
    </section>
  );
}
