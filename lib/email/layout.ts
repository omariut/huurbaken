// Minimal, email-client-safe HTML: tables + inline styles (many clients
// strip <style> and ignore flexbox/grid). Every dynamic value is escaped,
// because lead data is user input and must never become markup.

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

const C = { navy: "#0F2A3D", amber: "#F2A93B", stone: "#F5F1EA", slate: "#4A5A67", ink: "#14212B", border: "#E7E0D3" };

export function detailsTable(rows: [label: string, value: string][]): string {
  const body = rows
    .filter(([, v]) => v)
    .map(
      ([label, value]) =>
        `<tr><td style="padding:6px 12px 6px 0;color:${C.slate};font-size:14px;vertical-align:top;white-space:nowrap">${escapeHtml(label)}</td>` +
        `<td style="padding:6px 0;color:${C.ink};font-size:14px;white-space:pre-line">${escapeHtml(value)}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">${body}</table>`;
}

export function button(href: string, label: string): string {
  return `<a href="${escapeHtml(href)}" style="display:inline-block;background:${C.amber};color:${C.navy};font-weight:700;text-decoration:none;padding:12px 20px;border-radius:8px">${escapeHtml(label)}</a>`;
}

/** Wraps already-safe inner HTML in the branded shell. */
export function emailLayout({ lang, preheader, inner, footer }: { lang: string; preheader: string; inner: string; footer?: string }): string {
  return `<!doctype html>
<html lang="${lang}">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Huurbaken</title></head>
<body style="margin:0;background:${C.stone};font-family:Arial,Helvetica,sans-serif;color:${C.ink}">
<span style="display:none;max-height:0;overflow:hidden;opacity:0">${escapeHtml(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${C.stone};padding:24px 12px">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid ${C.border};border-radius:12px;overflow:hidden">
<tr><td style="background:${C.navy};padding:18px 24px;color:${C.stone};font-family:Georgia,serif;font-size:20px;font-weight:bold">
<span style="color:${C.amber}">&#9679;</span> Huurbaken</td></tr>
<tr><td style="padding:24px;font-size:15px;line-height:1.55">${inner}</td></tr>
</table>
${footer ? `<p style="max-width:560px;margin:16px auto 0;color:${C.slate};font-size:12px;line-height:1.5">${escapeHtml(footer)}</p>` : ""}
</td></tr></table>
</body></html>`;
}
