import { notFound } from "next/navigation";
import { ArrowLeftIcon, MailIcon, PhoneIcon } from "lucide-react";
import { getFormatter, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getAdminSession } from "@/lib/auth";
import { approximateCoordinates } from "@/lib/geo";
import { getLeadDetail, getLeadPhotoUrls } from "@/lib/admin/leads";
import type { LeadStatus } from "@/lib/lead-options";
import { NoteForm } from "@/components/admin/note-form";
import { StatusBadge } from "@/components/admin/status-badge";
import { StatusChanger } from "@/components/admin/status-changer";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function LeadDetailPage({ params }: PageProps<"/[locale]/admin/leads/[id]">) {
  const { id } = await params;
  if (!UUID.test(id)) notFound();
  const [{ lead, notes, events }, session, photoUrls] = await Promise.all([
    getLeadDetail(id),
    getAdminSession(),
    getLeadPhotoUrls(id),
  ]);
  if (!lead) notFound();

  const t = await getTranslations("Admin");
  const tType = await getTranslations("PropertyType");
  const tForm = await getTranslations("LeadForm");
  const tLocale = await getTranslations("LocaleNames");
  const format = await getFormatter();
  const me = session.status === "admin" ? session.userId : null;
  const date = (d: string) => format.dateTime(new Date(d), { dateStyle: "medium", timeStyle: "short" });

  const property: [string, string][] = [
    [t("detail.fields.type"), tType(lead.property_type as "apartment")],
    [t("detail.fields.units"), String(lead.units)],
    [t("detail.fields.rentalStatus"), tForm(`rentalStatus.${lead.rental_status as "vacant"}`)],
    [
      t("detail.fields.rent"),
      lead.monthly_rent != null
        ? format.number(lead.monthly_rent, { style: "currency", currency: "EUR", maximumFractionDigits: 0 })
        : t("detail.unknown"),
    ],
    [
      t("detail.fields.address"),
      [lead.street, `${lead.postcode} ${lead.city}`, tForm(`country.${lead.country as "NL"}`)].filter(Boolean).join(", "),
    ],
    [t("detail.fields.timeline"), tForm(`timeline.${lead.timeline as "asap"}`)],
  ];

  // A pin matching the city-centre lookup means no exact pin was placed.
  const approx = approximateCoordinates(lead.city);
  const hasCoords = lead.lat != null && lead.lng != null;
  const isApprox = hasCoords && approx != null && approx.lat === lead.lat && approx.lng === lead.lng;
  const osmUrl = hasCoords
    ? `https://www.openstreetmap.org/?mlat=${lead.lat}&mlon=${lead.lng}#map=17/${lead.lat}/${lead.lng}`
    : null;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <Link href="/admin/leads" className="inline-flex items-center gap-1 text-sm font-semibold text-navy hover:underline">
        <ArrowLeftIcon aria-hidden="true" className="size-4" />
        {t("detail.back")}
      </Link>

      <header className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl">{lead.owner_name}</h1>
          <p className="mt-1 text-sm">{t("detail.received", { date: date(lead.created_at) })}</p>
        </div>
        <StatusBadge status={lead.status as LeadStatus} className="px-3 py-1 text-sm" />
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="space-y-6">
          <section aria-labelledby="property" className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 id="property" className="text-xl">{t("detail.property")}</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              {property.map(([label, value]) => (
                <div key={label}>
                  <dt className="text-xs font-semibold uppercase tracking-wide">{label}</dt>
                  <dd className="mt-0.5 text-ink">{value}</dd>
                </div>
              ))}
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide">{t("detail.fields.location")}</dt>
                <dd className="mt-0.5 text-ink">
                  {osmUrl ? (
                    <>
                      {isApprox ? t("detail.locationApprox") : t("detail.locationPin")} ·{" "}
                      <a href={osmUrl} target="_blank" rel="noopener" className="font-medium text-navy underline underline-offset-2">
                        {t("detail.openMap")}
                      </a>
                    </>
                  ) : (
                    t("detail.unknown")
                  )}
                </dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="message" className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 id="message" className="text-xl">{t("detail.message")}</h2>
            <p className="mt-3 whitespace-pre-line text-ink">{lead.message || t("detail.noMessage")}</p>
          </section>

          <section aria-labelledby="photos" className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 id="photos" className="text-xl">{t("detail.photos")}</h2>
            {photoUrls.length === 0 ? (
              <p className="mt-3 text-sm">{t("detail.noPhotos")}</p>
            ) : (
              <>
                <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {photoUrls.map((url, i) => (
                    <li key={url}>
                      <a href={url} target="_blank" rel="noopener" className="block overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring">
                        {/* Signed URLs expire after an hour, so optimizing/caching them via next/image adds nothing. */}
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={url}
                          alt={t("detail.photoAlt", { n: i + 1, name: lead.owner_name })}
                          className="aspect-[4/3] w-full object-cover transition-transform hover:scale-105"
                        />
                      </a>
                    </li>
                  ))}
                </ul>
                <p className="mt-2 text-xs">{t("detail.photosExpire")}</p>
              </>
            )}
          </section>

          <section aria-labelledby="notes" className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
            <h2 id="notes" className="text-xl">{t("detail.notes")}</h2>
            <NoteForm leadId={lead.id} />
            {notes.length === 0 ? (
              <p className="text-sm">{t("detail.noNotes")}</p>
            ) : (
              <ul className="space-y-3">
                {notes.map((n) => (
                  <li key={n.id} className="rounded-xl bg-stone p-4">
                    <p className="whitespace-pre-line text-ink">{n.body}</p>
                    <p className="mt-2 text-xs">
                      {date(n.created_at)} · {n.author_id === me ? t("detail.byYou") : t("detail.byTeam")}
                    </p>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>

        <div className="space-y-6">
          <section className="space-y-4 rounded-2xl border border-stone-200 bg-white p-5">
            <StatusChanger key={lead.status} leadId={lead.id} status={lead.status as LeadStatus} />
          </section>

          <section aria-labelledby="contact" className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 id="contact" className="text-xl">{t("detail.contact")}</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide">{t("detail.fields.email")}</dt>
                <dd>
                  <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 font-medium text-navy hover:underline">
                    <MailIcon aria-hidden="true" className="size-4" />
                    {lead.email}
                  </a>
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide">{t("detail.fields.phone")}</dt>
                <dd>
                  {lead.phone ? (
                    <a href={`tel:${lead.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 font-medium text-navy hover:underline">
                      <PhoneIcon aria-hidden="true" className="size-4" />
                      {lead.phone}
                    </a>
                  ) : (
                    t("detail.unknown")
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide">{t("detail.fields.locale")}</dt>
                <dd className="text-ink">{tLocale(lead.locale as "nl")}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide">{t("detail.fields.consent")}</dt>
                <dd className="text-ink">{t("detail.consentGiven")}</dd>
              </div>
            </dl>
          </section>

          <section aria-labelledby="timeline" className="rounded-2xl border border-stone-200 bg-white p-5">
            <h2 id="timeline" className="text-xl">{t("detail.timeline")}</h2>
            <ol className="mt-4 space-y-4 border-l-2 border-stone-200 pl-4">
              <li className="relative">
                <span aria-hidden="true" className="absolute -left-[1.4rem] top-1 size-3 rounded-full border-2 border-white bg-amber" />
                <p className="text-sm font-medium text-ink">{t("detail.created")}</p>
                <p className="text-xs">{date(lead.created_at)}</p>
              </li>
              {events.map((e) => (
                <li key={e.id} className="relative">
                  <span aria-hidden="true" className="absolute -left-[1.4rem] top-1 size-3 rounded-full border-2 border-white bg-navy" />
                  <p className="text-sm font-medium text-ink">
                    {t("detail.changed", {
                      from: e.from_status ? t(`status.${e.from_status as LeadStatus}`) : "–",
                      to: t(`status.${e.to_status as LeadStatus}`),
                    })}
                  </p>
                  <p className="text-xs">
                    {date(e.created_at)} · {e.changed_by === me ? t("detail.byYou") : t("detail.byTeam")}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  );
}
