import { DownloadIcon } from "lucide-react";
import { getFormatter, getLocale, getTranslations } from "next-intl/server";
import { getPathname, Link } from "@/i18n/navigation";
import { filtersToQuery, parseLeadFilters } from "@/lib/admin/lead-filters";
import { listLeads, PAGE_SIZE } from "@/lib/admin/leads";
import { countries, leadStatuses, propertyTypes, type LeadStatus } from "@/lib/lead-options";
import { StatusBadge } from "@/components/admin/status-badge";
import { Button } from "@/components/ui/button";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

const selectClass =
  "h-10 w-full rounded-lg border border-input bg-white px-3 text-sm text-ink outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export default async function LeadsPage({ searchParams }: Props) {
  const filters = parseLeadFilters(await searchParams);
  const { leads, total } = await listLeads(filters);
  const t = await getTranslations("Admin.leads");
  const tStatus = await getTranslations("Admin.status");
  const tType = await getTranslations("PropertyType");
  const tCountry = await getTranslations("LeadForm.country");
  const format = await getFormatter();
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const query = filtersToQuery(filters);
  const exportQuery = new URLSearchParams(query);
  exportQuery.delete("page"); // export = all pages of the current filter
  const exportHref = `${getPathname({ href: "/admin/leads/export", locale: await getLocale() })}${exportQuery.size ? `?${exportQuery}` : ""}`;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl">{t("title")}</h1>
          <p className="mt-1" aria-live="polite">{t("count", { count: total })}</p>
        </div>
        {/* Route handler: streams a CSV of exactly the current filters. */}
        <Button asChild variant="outline">
          <a href={exportHref}>
            <DownloadIcon aria-hidden="true" />
            {t("export")}
          </a>
        </Button>
      </header>

      {/* A plain GET form: filters land in the URL, so results are
          shareable, bookmarkable and survive refresh/back. */}
      <form method="get" className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_1fr_auto]">
        <label className="space-y-1 text-sm font-medium text-ink">
          {t("search")}
          <input
            name="q"
            type="search"
            defaultValue={filters.q ?? ""}
            placeholder={t("searchPlaceholder")}
            className={selectClass}
          />
        </label>
        <label className="space-y-1 text-sm font-medium text-ink">
          {t("status")}
          <select name="status" defaultValue={filters.status ?? ""} className={selectClass}>
            <option value="">{t("all")}</option>
            {leadStatuses.map((s) => (
              <option key={s} value={s}>{tStatus(s)}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium text-ink">
          {t("type")}
          <select name="type" defaultValue={filters.type ?? ""} className={selectClass}>
            <option value="">{t("all")}</option>
            {propertyTypes.map((p) => (
              <option key={p} value={p}>{tType(p)}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium text-ink">
          {t("country")}
          <select name="country" defaultValue={filters.country ?? ""} className={selectClass}>
            <option value="">{t("all")}</option>
            {countries.map((c) => (
              <option key={c} value={c}>{tCountry(c)}</option>
            ))}
          </select>
        </label>
        <label className="space-y-1 text-sm font-medium text-ink">
          {t("sort")}
          <select name="sort" defaultValue={filters.sort} className={selectClass}>
            <option value="newest">{t("newest")}</option>
            <option value="oldest">{t("oldest")}</option>
          </select>
        </label>
        <div className="flex items-end gap-2">
          <Button type="submit" className="h-10 px-4">{t("apply")}</Button>
          <Button asChild variant="ghost" className="h-10 px-3">
            <Link href="/admin/leads">{t("reset")}</Link>
          </Button>
        </div>
      </form>

      <div className="overflow-x-auto rounded-2xl border border-stone-200 bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-stone-200 bg-stone/60 text-xs uppercase tracking-wide">
            <tr>
              <th scope="col" className="px-4 py-3 font-semibold">{t("colDate")}</th>
              <th scope="col" className="px-4 py-3 font-semibold">{t("colName")}</th>
              <th scope="col" className="px-4 py-3 font-semibold">{t("colLocation")}</th>
              <th scope="col" className="px-4 py-3 font-semibold">{t("colType")}</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">{t("colUnits")}</th>
              <th scope="col" className="px-4 py-3 text-right font-semibold">{t("colRent")}</th>
              <th scope="col" className="px-4 py-3 font-semibold">{t("colStatus")}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-200">
            {leads.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-10 text-center">{t("empty")}</td>
              </tr>
            )}
            {leads.map((l) => (
              <tr key={l.id} className="hover:bg-stone/50">
                <td className="whitespace-nowrap px-4 py-3">
                  {format.dateTime(new Date(l.created_at), { dateStyle: "medium" })}
                </td>
                <td className="px-4 py-3">
                  {/* The name is the link: one tab stop per row. */}
                  <Link href={`/admin/leads/${l.id}`} className="font-semibold text-navy underline-offset-4 hover:underline">
                    {l.owner_name}
                  </Link>
                </td>
                <td className="px-4 py-3">{l.city}, {l.postcode} ({l.country})</td>
                <td className="px-4 py-3">{tType(l.property_type as "apartment")}</td>
                <td className="px-4 py-3 text-right tabular-nums">{l.units}</td>
                <td className="px-4 py-3 text-right tabular-nums">
                  {l.monthly_rent != null
                    ? format.number(l.monthly_rent, { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
                    : "–"}
                </td>
                <td className="px-4 py-3"><StatusBadge status={l.status as LeadStatus} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <nav aria-label={t("pagination")} className="flex items-center justify-between text-sm">
          {filters.page > 1 ? (
            <Link href={{ pathname: "/admin/leads", query: { ...query, page: String(filters.page - 1) } }} className="font-semibold text-navy hover:underline">
              ← {t("previous")}
            </Link>
          ) : <span />}
          <span>{t("pageOf", { page: filters.page, pages })}</span>
          {filters.page < pages ? (
            <Link href={{ pathname: "/admin/leads", query: { ...query, page: String(filters.page + 1) } }} className="font-semibold text-navy hover:underline">
              {t("next")} →
            </Link>
          ) : <span />}
        </nav>
      )}
    </div>
  );
}
