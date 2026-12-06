import { getTranslations } from "next-intl/server";
import { getPathname, Link } from "@/i18n/navigation";
import { getLocale } from "next-intl/server";
import { getMapLeads } from "@/lib/admin/leads";
import { leadStatuses, type LeadStatus } from "@/lib/lead-options";
import { LeadMapLoader } from "@/components/admin/lead-map-loader";
import type { MapLead } from "@/components/admin/lead-map";
import { StatusBadge } from "@/components/admin/status-badge";

export default async function MapPage() {
  const t = await getTranslations("Admin");
  const tType = await getTranslations("PropertyType");
  const locale = await getLocale();
  const rows = await getMapLeads();

  const leads: MapLead[] = rows
    .filter((l) => l.lat != null && l.lng != null)
    .map((l) => ({
      id: l.id,
      name: l.owner_name,
      subtitle: `${tType(l.property_type as "apartment")} · ${l.city} (${l.country})`,
      status: l.status as LeadStatus,
      statusLabel: t(`status.${l.status as LeadStatus}`),
      lat: l.lat!,
      lng: l.lng!,
      href: getPathname({ href: `/admin/leads/${l.id}`, locale }),
    }));

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <header>
        <h1 className="text-3xl">{t("map.title")}</h1>
        <p className="mt-1 text-sm">{t("map.intro")}</p>
        <p className="mt-1 text-sm">
          {t("map.count", { shown: leads.length, total: rows.length, missing: rows.length - leads.length })}{" "}
          <Link href="/admin/leads" className="font-semibold text-navy underline-offset-4 hover:underline">
            {t("nav.leads")} →
          </Link>
        </p>
      </header>
      <ul aria-label={t("map.legend")} className="flex flex-wrap gap-2">
        {leadStatuses.map((s) => (
          <li key={s}>
            <StatusBadge status={s} />
          </li>
        ))}
      </ul>
      <LeadMapLoader leads={leads} openLabel={t("map.open")} label={t("map.label")} />
    </div>
  );
}
