import "server-only";
import { Resend } from "resend";
import { getTranslations } from "next-intl/server";
import { routing } from "@/i18n/routing";
import { siteUrl } from "@/lib/metadata";
import type { LeadData } from "@/lib/validation/lead";
import { button, detailsTable, emailLayout, escapeHtml } from "./layout";
import { senderFrom } from "./sender";

type Locale = "nl" | "en";

async function leadRows(lead: LeadData, locale: Locale): Promise<[string, string][]> {
  const t = await getTranslations({ locale, namespace: "Email.fields" });
  const tType = await getTranslations({ locale, namespace: "PropertyType" });
  const tForm = await getTranslations({ locale, namespace: "LeadForm" });
  const rent =
    lead.monthlyRent != null
      ? new Intl.NumberFormat(locale, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(lead.monthlyRent)
      : "";
  return [
    [t("name"), lead.ownerName],
    [t("email"), lead.email],
    [t("phone"), lead.phone],
    [t("property"), `${tType(lead.propertyType)} · ${lead.units}×`],
    [t("location"), [lead.street, `${lead.postcode} ${lead.city}`, tForm(`country.${lead.country}`)].filter(Boolean).join(", ")],
    [t("rental"), tForm(`rentalStatus.${lead.rentalStatus}`)],
    [t("rent"), rent],
    [t("timeline"), tForm(`timeline.${lead.timeline}`)],
    [t("message"), lead.message],
  ];
}

async function ownerConfirmation(lead: LeadData, locale: Locale) {
  const t = await getTranslations({ locale, namespace: "Email.owner" });
  const inner = [
    `<p>${escapeHtml(t("greeting", { name: lead.ownerName }))}</p>`,
    `<p>${escapeHtml(t("intro", { city: lead.city }))}</p>`,
    `<p>${escapeHtml(t("next"))}</p>`,
    `<h2 style="font-family:Georgia,serif;font-size:17px;color:#0F2A3D;margin:24px 0 8px">${escapeHtml(t("summaryTitle"))}</h2>`,
    detailsTable(await leadRows(lead, locale)),
    `<p style="margin-top:24px">${escapeHtml(t("closing"))}<br>${escapeHtml(t("signature"))}</p>`,
  ].join("");
  return {
    subject: t("subject"),
    html: emailLayout({ lang: locale, preheader: t("intro", { city: lead.city }), inner, footer: t("footer") }),
    text: `${t("greeting", { name: lead.ownerName })}\n\n${t("intro", { city: lead.city })}\n\n${t("next")}\n\n${t("closing")}\n${t("signature")}`,
  };
}

async function teamAlert(lead: LeadData, leadId: string) {
  // The team works in the default locale; owner emails use the owner's.
  const locale = routing.defaultLocale as Locale;
  const t = await getTranslations({ locale, namespace: "Email.team" });
  const tType = await getTranslations({ locale, namespace: "PropertyType" });
  const url = new URL(`/${locale}/admin/leads/${leadId}`, siteUrl()).toString();
  const subject = t("subject", { type: tType(lead.propertyType), city: lead.city });
  const inner = `<p>${escapeHtml(t("intro"))}</p>${detailsTable(await leadRows(lead, locale))}<p style="margin-top:24px">${button(url, t("open"))}</p>`;
  return { subject, html: emailLayout({ lang: locale, preheader: subject, inner }), text: `${t("intro")}\n\n${url}` };
}

/**
 * Sends the owner confirmation and the team alert. Called from `after()`
 * in the submit action, i.e. after the visitor already got their redirect,
 * so a slow or failing email provider never breaks a submission. Failures
 * are logged; the lead is safely stored either way.
 */
export async function sendLeadEmails(lead: LeadData, leadId: string, locale: Locale) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.info("[email] RESEND_API_KEY not set, skipping lead emails");
    return;
  }
  const resend = new Resend(apiKey);
  const from = senderFrom(process.env.EMAIL_FROM);
  const team = process.env.LEAD_ALERT_EMAIL;

  const [owner, alert] = await Promise.all([ownerConfirmation(lead, locale), teamAlert(lead, leadId)]);
  const results = await Promise.allSettled([
    resend.emails.send({ from, to: lead.email, subject: owner.subject, html: owner.html, text: owner.text }),
    team
      ? resend.emails.send({ from, to: team, replyTo: lead.email, subject: alert.subject, html: alert.html, text: alert.text })
      : Promise.resolve(null),
  ]);
  for (const r of results) {
    if (r.status === "rejected") console.error("[email] send failed", r.reason);
    else if (r.value && "error" in r.value && r.value.error) console.error("[email] send failed", r.value.error.message);
  }
}
