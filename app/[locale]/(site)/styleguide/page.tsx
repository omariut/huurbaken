import type { Metadata } from "next";
import Image from "next/image";
import { getTranslations } from "next-intl/server";
import { Button } from "@/components/ui/button";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Metadata");
  return { title: t("styleguideTitle"), robots: { index: false, follow: false } };
}

// Token names and hex values are code identifiers, not copy, so they
// are not translated.
const colors = [
  { name: "navy", hex: "#0F2A3D", className: "bg-navy" },
  { name: "navy-700", hex: "#1C4058", className: "bg-navy-700" },
  { name: "amber", hex: "#F2A93B", className: "bg-amber" },
  { name: "amber-600", hex: "#D98E1F", className: "bg-amber-600" },
  { name: "brick", hex: "#B5523B", className: "bg-brick" },
  { name: "stone", hex: "#F5F1EA", className: "bg-stone" },
  { name: "stone-200", hex: "#E7E0D3", className: "bg-stone-200" },
  { name: "slate", hex: "#4A5A67", className: "bg-slate" },
  { name: "ink", hex: "#14212B", className: "bg-ink" },
  { name: "success", hex: "#2F7D5B", className: "bg-success" },
  { name: "error", hex: "#C2412D", className: "bg-error" },
];

export default async function StyleguidePage() {
  const t = await getTranslations("Styleguide");

  return (
    <div className="mx-auto w-full max-w-6xl space-y-14 px-4 py-12 sm:px-6">
      <header className="space-y-2">
        <h1 className="text-4xl">{t("title")}</h1>
        <p>{t("intro")}</p>
      </header>

      <section className="space-y-4">
        <h2 className="text-2xl">{t("colors")}</h2>
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {colors.map((c) => (
            <li key={c.name} className="overflow-hidden rounded-lg border border-stone-200 bg-white">
              <div className={`h-16 ${c.className}`} />
              <div className="p-3 text-sm">
                <p className="font-semibold text-ink">{c.name}</p>
                <p className="font-mono text-xs">{c.hex}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl">{t("typography")}</h2>
        <div className="space-y-3 rounded-lg border border-stone-200 bg-white p-6">
          <p className="text-5xl font-heading font-bold text-navy">{t("sampleHeading")}</p>
          <p className="text-3xl font-heading font-semibold text-navy">{t("sampleHeading")}</p>
          <p className="text-xl font-heading font-semibold text-navy">{t("sampleHeading")}</p>
          <p className="max-w-prose text-lg">{t("sampleBody")}</p>
          <p className="font-semibold text-ink">{t("sampleStrong")}</p>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl">{t("buttons")}</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button size="lg">{t("buttonDefault")}</Button>
          <Button size="lg" variant="cta">{t("buttonCta")}</Button>
          <Button size="lg" variant="outline">{t("buttonOutline")}</Button>
          <Button size="lg" variant="secondary">{t("buttonSecondary")}</Button>
          <Button size="lg" variant="ghost">{t("buttonGhost")}</Button>
          <Button size="lg" variant="link">{t("buttonLink")}</Button>
        </div>
        <div className="flex flex-wrap items-center gap-3 rounded-lg bg-navy p-6 [--ring:var(--color-amber)]">
          <Button size="lg" variant="cta">{t("buttonCta")}</Button>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl">{t("logo")}</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <figure className="space-y-3 rounded-lg border border-stone-200 bg-white p-6">
            <Image src="/brand/huurbaken-logo.svg" alt="Huurbaken" width={206} height={40} unoptimized />
            <figcaption className="text-sm">{t("logoDefault")}</figcaption>
          </figure>
          <figure className="space-y-3 rounded-lg bg-navy p-6">
            <Image src="/brand/huurbaken-logo-light.svg" alt="Huurbaken" width={206} height={40} unoptimized />
            <figcaption className="text-sm text-stone">{t("logoLight")}</figcaption>
          </figure>
          <figure className="space-y-3 rounded-lg border border-stone-200 bg-white p-6">
            <div className="flex items-end gap-4">
              <Image src="/brand/huurbaken-icon.svg" alt="Huurbaken" width={64} height={64} unoptimized />
              <Image src="/brand/huurbaken-icon.svg" alt="" width={32} height={32} unoptimized />
              <Image src="/brand/huurbaken-icon.svg" alt="" width={16} height={16} unoptimized />
            </div>
            <figcaption className="text-sm">{t("logoIcon")}</figcaption>
          </figure>
        </div>
      </section>
    </div>
  );
}
