// Fails (exit 1) when the message files don't share exactly the same keys.
// Usage: node scripts/check-i18n-keys.mjs [messagesDir]
import { readdirSync, readFileSync } from "node:fs";
import { join, basename } from "node:path";

const dir = process.argv[2] ?? "messages";
const REFERENCE = "nl"; // default locale = source of truth for the report

// { a: { b: "x" }, c: "y" } -> ["a.b", "c"]
// Only leaves count, so a string in one file vs an object in the other
// ("a" vs "a.b") shows up as a mismatch too.
function flatten(obj, prefix = "") {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;
    return value !== null && typeof value === "object" && !Array.isArray(value)
      ? flatten(value, path)
      : [path];
  });
}

const files = readdirSync(dir).filter((f) => f.endsWith(".json"));
const keysByLocale = new Map(
  files.map((f) => {
    const json = JSON.parse(readFileSync(join(dir, f), "utf8"));
    return [basename(f, ".json"), new Set(flatten(json))];
  }),
);

const reference = keysByLocale.get(REFERENCE);
if (!reference) {
  console.error(`✖ ${join(dir, REFERENCE)}.json not found`);
  process.exit(1);
}

let failed = false;
for (const [locale, keys] of keysByLocale) {
  if (locale === REFERENCE) continue;
  const missing = [...reference].filter((k) => !keys.has(k));
  const extra = [...keys].filter((k) => !reference.has(k));
  for (const k of missing) console.error(`✖ ${locale}.json is missing "${k}"`);
  for (const k of extra) console.error(`✖ ${locale}.json has extra key "${k}" (not in ${REFERENCE}.json)`);
  if (missing.length || extra.length) failed = true;
}

if (failed) process.exit(1);
console.log(`✔ ${keysByLocale.size} locales, ${reference.size} keys each, all in sync`);
