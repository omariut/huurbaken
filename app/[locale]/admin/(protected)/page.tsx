import { ArrowRightIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getDashboardStats } from "@/lib/admin/leads";
import { leadStatuses, type LeadStatus } from "@/lib/lead-options";
import { StatCard } from "@/components/admin/stat-card";
import { StatusBadge, statusDot } from "@/components/admin/status-badge";

// A Server Component can query the database directly: no API route, no
// client fetching, no loading spinners in the browser. RLS still applies
// because the query runs as the signed-in user.
export default async function AdminDashboardPage() {
  const t = await getTranslations("Admin.dashboard");
  const tStatus = await getTranslations("Admin.status");
  const tType = await getTranslations("PropertyType");
  const format = await getFormatter();
  const stats = await getDashboardStats();
  const max = Math.max(1, ...Object.values(stats.perStatus));

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      <header>
        <h1 className="text-3xl">{t("title")}</h1>
        <p className="mt-1">{t("intro")}</p>
      </header>

      <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label={t("newThisWeek")} value={format.number(stats.newThisWeek)} />
        <StatCard label={t("total")} value={format.number(stats.total)} />
        <StatCard label={t("open")} value={format.number(stats.open)} />
        <StatCard
          label={t("conversion")}
          value={format.number(stats.conversion, { style: "percent", maximumFractionDigits: 0 })}
          hint={t("conversionHint")}
        />
      </dl>

      <div className="grid gap-6 lg:grid-cols-2">
        <section aria-labelledby="per-status" className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 id="per-status" className="text-xl">{t("perStatus")}</h2>
          <ul className="mt-4 space-y-3">
            {leadStatuses.map((s: LeadStatus) => (
              <li key={s}>
                <Link
                  href={{ pathname: "/admin/leads", query: { status: s } }}
                  className="group block rounded outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <div className="flex justify-between text-sm">
                    <span className="font-medium text-ink group-hover:underline">{tStatus(s)}</span>
                    <span>{stats.perStatus[s]}</span>
                  </div>
                  {/* Decorative bar; the number above is the accessible value. */}
                  <div aria-hidden="true" className="mt-1 h-2 rounded-full bg-stone">
                    <div
                      className={`h-2 rounded-full ${statusDot[s]}`}
                      style={{ width: `${(stats.perStatus[s] / max) * 100}%` }}
                    />
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="recent" className="rounded-2xl border border-stone-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <h2 id="recent" className="text-xl">{t("recent")}</h2>
            <Link href="/admin/leads" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">
              {t("viewAll")}
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <ul className="mt-3 divide-y divide-stone-200">
            {stats.recent.map((l) => (
              <li key={l.id}>
                <Link
                  href={`/admin/leads/${l.id}`}
                  className="flex items-center justify-between gap-3 rounded py-3 outline-none hover:bg-stone/60 focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium text-ink">{l.owner_name}</span>
                    <span className="block truncate text-sm">
                      {tType(l.property_type as "apartment")} · {l.city} ({l.country}) ·{" "}
                      {format.relativeTime(new Date(l.created_at))}
                    </span>
                  </span>
                  <StatusBadge status={l.status as LeadStatus} />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
