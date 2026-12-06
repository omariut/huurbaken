import { execFileSync } from "node:child_process";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const script = join(__dirname, "check-i18n-keys.mjs");

function run(dir?: string) {
  try {
    const out = execFileSync("node", dir ? [script, dir] : [script], { encoding: "utf8", stdio: "pipe" });
    return { code: 0, out };
  } catch (e) {
    const err = e as { status: number; stderr: string };
    return { code: err.status, out: err.stderr };
  }
}

function fixture(nl: object, en: object) {
  const dir = mkdtempSync(join(tmpdir(), "i18n-"));
  writeFileSync(join(dir, "nl.json"), JSON.stringify(nl));
  writeFileSync(join(dir, "en.json"), JSON.stringify(en));
  return dir;
}

describe("check-i18n-keys script", () => {
  it("passes on the real message files", () => {
    expect(run().code).toBe(0);
  });

  it("passes when nested keys match", () => {
    expect(run(fixture({ A: { b: "x" } }, { A: { b: "y" } })).code).toBe(0);
  });

  it("fails and names missing and extra keys", () => {
    const { code, out } = run(fixture({ A: { b: "x", c: "y" } }, { A: { b: "x" }, D: "z" }));
    expect(code).toBe(1);
    expect(out).toContain('en.json is missing "A.c"');
    expect(out).toContain('en.json has extra key "D"');
  });

  it("treats a string vs an object at the same key as a mismatch", () => {
    expect(run(fixture({ A: "text" }, { A: { nested: "x" } })).code).toBe(1);
  });
});
