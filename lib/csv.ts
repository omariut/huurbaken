// CSV helpers for the admin export (pure functions, unit-tested).

/**
 * One CSV cell: RFC 4180 quoting plus a guard against CSV/formula
 * injection. A value starting with = + - @ (or tab/CR) would be executed
 * as a formula when opened in Excel/Sheets, so it gets a leading quote.
 */
export function csvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let s = String(value);
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
  return /[",\n\r;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Full CSV document with a UTF-8 BOM so Excel shows ü/ë correctly. */
export function toCsv<T extends Record<string, unknown>>(rows: T[], columns: readonly (keyof T & string)[]): string {
  const lines = [columns.join(","), ...rows.map((row) => columns.map((c) => csvCell(row[c])).join(","))];
  return "﻿" + lines.join("\r\n");
}
