import { describe, expect, it } from "vitest";
import { csvCell, toCsv } from "./csv";

describe("csvCell", () => {
  it("leaves plain values alone and blanks null/undefined", () => {
    expect(csvCell("Amsterdam")).toBe("Amsterdam");
    expect(csvCell(42)).toBe("42");
    expect(csvCell(null)).toBe("");
    expect(csvCell(undefined)).toBe("");
  });

  it("quotes values containing separators, quotes or newlines (RFC 4180)", () => {
    expect(csvCell("Smit, Jan")).toBe('"Smit, Jan"');
    expect(csvCell('He said "hi"')).toBe('"He said ""hi"""');
    expect(csvCell("line 1\nline 2")).toBe('"line 1\nline 2"');
    expect(csvCell("a;b")).toBe('"a;b"'); // Excel in NL/DE uses ; as separator
  });

  it.each(["=HYPERLINK(\"http://evil\")", "+31 6 1234", "-2+3", "@SUM(A1)"])(
    "neutralizes formula injection: %s",
    (value) => {
      expect(csvCell(value).replace(/^"/, "").startsWith("'")).toBe(true);
    },
  );
});

describe("toCsv", () => {
  it("writes a BOM, a header row and CRLF line endings", () => {
    const csv = toCsv([{ name: "Jan", city: "Köln" }], ["name", "city"]);
    expect(csv.startsWith("﻿")).toBe(true);
    expect(csv.slice(1)).toBe("name,city\r\nJan,Köln");
  });

  it("only exports the requested columns, in order", () => {
    const csv = toCsv([{ a: 1, b: 2, secret: "x" }], ["b", "a"]);
    expect(csv.slice(1)).toBe("b,a\r\n2,1");
  });
});
