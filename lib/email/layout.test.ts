import { describe, expect, it } from "vitest";
import { button, detailsTable, emailLayout, escapeHtml } from "./layout";

describe("escapeHtml", () => {
  it("escapes every HTML-significant character", () => {
    expect(escapeHtml(`<a href="x" onclick='y'>&</a>`)).toBe(
      "&lt;a href=&quot;x&quot; onclick=&#39;y&#39;&gt;&amp;&lt;/a&gt;",
    );
  });
});

describe("detailsTable", () => {
  it("escapes user input so it can't become markup in the team's inbox", () => {
    const html = detailsTable([["Naam", "<script>alert(1)</script>"]]);
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });

  it("skips empty optional values", () => {
    const html = detailsTable([
      ["Telefoon", ""],
      ["Stad", "Utrecht"],
    ]);
    expect(html).not.toContain("Telefoon");
    expect(html).toContain("Utrecht");
  });
});

describe("button and layout", () => {
  it("escapes the link target", () => {
    expect(button('https://x.test/"onmouseover="alert(1)', "Open")).toContain("&quot;onmouseover=&quot;");
  });

  it("sets the document language and includes the footer", () => {
    const html = emailLayout({ lang: "en", preheader: "Hi", inner: "<p>Body</p>", footer: "Fictional" });
    expect(html).toContain('<html lang="en">');
    expect(html).toContain("<p>Body</p>");
    expect(html).toContain("Fictional");
  });
});
