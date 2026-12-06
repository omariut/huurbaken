import { describe, expect, it } from "vitest";
import { filtersToQuery, parseLeadFilters } from "./lead-filters";

describe("parseLeadFilters", () => {
  it("falls back to defaults for an empty URL", () => {
    expect(parseLeadFilters({})).toEqual({
      q: undefined,
      status: undefined,
      type: undefined,
      country: undefined,
      sort: "newest",
      page: 1,
    });
  });

  it("reads valid filters", () => {
    expect(parseLeadFilters({ q: " berlin ", status: "new", type: "apartment", country: "DE", sort: "oldest", page: "3" })).toEqual({
      q: "berlin",
      status: "new",
      type: "apartment",
      country: "DE",
      sort: "oldest",
      page: 3,
    });
  });

  it("turns junk into defaults instead of crashing the page", () => {
    const f = parseLeadFilters({ status: "banana", type: "castle", country: "FR", sort: "random", page: "-4" });
    expect(f).toMatchObject({ status: undefined, type: undefined, country: undefined, sort: "newest", page: 1 });
    expect(parseLeadFilters({ page: "abc" }).page).toBe(1);
  });

  it("treats empty form fields as 'no filter'", () => {
    expect(parseLeadFilters({ q: "", status: "", type: "", country: "" })).toMatchObject({
      q: undefined,
      status: undefined,
    });
  });

  it("uses the first value when a param is repeated", () => {
    expect(parseLeadFilters({ status: ["viewing", "lost"] }).status).toBe("viewing");
  });
});

describe("filtersToQuery", () => {
  it("drops defaults so URLs stay short", () => {
    expect(filtersToQuery({ sort: "newest", page: 1 })).toEqual({});
  });

  it("round-trips through parseLeadFilters", () => {
    const filters = parseLeadFilters({ q: "utrecht", status: "offer", sort: "oldest", page: "2" });
    expect(parseLeadFilters(filtersToQuery(filters))).toEqual(filters);
  });
});
