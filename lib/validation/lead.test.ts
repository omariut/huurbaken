import { describe, expect, it } from "vitest";
import { emptyLead, leadSchema, leadSteps, submissionMetaSchema, type LeadFormInput } from "./lead";

const valid: LeadFormInput = {
  ...emptyLead,
  propertyType: "multi_family",
  units: "8",
  rentalStatus: "fully_rented",
  monthlyRent: "7400",
  postcode: "1012ab",
  city: "Amsterdam",
  country: "NL",
  timeline: "asap",
  ownerName: "Test Eigenaar",
  email: "owner@example.com",
  consent: true,
};

/** First error message (a translation key) for a field, or undefined. */
function errorFor(input: Partial<LeadFormInput>, field: keyof LeadFormInput) {
  const result = leadSchema.safeParse({ ...valid, ...input });
  if (result.success) return undefined;
  return result.error.issues.find((i) => i.path[0] === field)?.message;
}

describe("leadSchema", () => {
  it("accepts a complete lead and transforms form strings into typed values", () => {
    const result = leadSchema.parse(valid);
    expect(result.units).toBe(8);
    expect(result.monthlyRent).toBe(7400);
    expect(result.postcode).toBe("1012 AB"); // NL postcodes are normalized
    expect(result.photos).toEqual([]);
  });

  it("returns translation keys, not sentences, as error messages", () => {
    expect(errorFor({ ownerName: "" }, "ownerName")).toBe("required");
    expect(errorFor({ ownerName: "x".repeat(121) }, "ownerName")).toBe("tooLong");
    expect(errorFor({ city: "   " }, "city")).toBe("required"); // trimmed first
  });

  describe("postcode depends on the country", () => {
    it.each(["1012 AB", "1012ab", "9999 ZZ"])("accepts Dutch %s", (postcode) => {
      expect(errorFor({ postcode, country: "NL" }, "postcode")).toBeUndefined();
    });
    it.each(["0123 AB", "1012", "10115", "1012 A1"])("rejects %s as a Dutch postcode", (postcode) => {
      expect(errorFor({ postcode, country: "NL" }, "postcode")).toBe("invalidPostcodeNL");
    });
    it("accepts a five-digit German postcode and keeps it as typed", () => {
      expect(leadSchema.parse({ ...valid, country: "DE", postcode: "10115" }).postcode).toBe("10115");
    });
    it("rejects a Dutch-format postcode for Germany", () => {
      expect(errorFor({ postcode: "1012 AB", country: "DE" }, "postcode")).toBe("invalidPostcodeDE");
    });
    it("still reports the postcode while other fields are invalid", () => {
      expect(errorFor({ postcode: "nope", ownerName: "" }, "postcode")).toBe("invalidPostcodeNL");
    });
    it("checks the postcode on step 2 while later steps are still empty (regression)", () => {
      // Real form state on step 2: step 3/4 choices are still "" (invalid
      // enums). Those abort object-level refinements in Zod 4 unless the
      // refinement declares `when`. Found by the Playwright suite.
      const onStep2 = { postcode: "1012 AB", country: "DE" as const, timeline: "" as never, consent: false, email: "" };
      expect(errorFor(onStep2, "postcode")).toBe("invalidPostcodeDE");
    });
  });

  describe("numbers arrive as strings from inputs", () => {
    it.each([
      ["0", "min1"],
      ["1001", "tooHigh"],
      ["2.5", "invalidNumber"],
      ["abc", "invalidNumber"],
    ])("units %s → %s", (units, key) => {
      expect(errorFor({ units }, "units")).toBe(key);
    });

    it.each([
      ["", undefined],
      ["1250", 1250],
      ["1250,50", 1250.5],
      ["1250.5", 1250.5],
    ])("monthly rent %j → %j", (monthlyRent, expected) => {
      expect(leadSchema.parse({ ...valid, monthlyRent }).monthlyRent).toBe(expected);
    });

    it("rejects malformed rent", () => {
      expect(errorFor({ monthlyRent: "12a" }, "monthlyRent")).toBe("invalidNumber");
      expect(errorFor({ monthlyRent: "-5" }, "monthlyRent")).toBe("invalidNumber");
    });
  });

  it("validates contact details", () => {
    expect(errorFor({ email: "" }, "email")).toBe("required");
    expect(errorFor({ email: "not-an-email" }, "email")).toBe("invalidEmail");
    expect(errorFor({ phone: "" }, "phone")).toBeUndefined(); // optional
    expect(errorFor({ phone: "+31 6 1234 5678" }, "phone")).toBeUndefined();
    expect(errorFor({ phone: "call me" }, "phone")).toBe("invalidPhone");
  });

  it("requires explicit GDPR consent", () => {
    expect(errorFor({ consent: false }, "consent")).toBe("consentRequired");
  });

  it("rejects values outside the allowed options", () => {
    expect(errorFor({ propertyType: "castle" as never }, "propertyType")).toBe("invalidOption");
    expect(errorFor({ timeline: "" as never }, "timeline")).toBe("invalidOption");
  });

  describe("photos", () => {
    const path = (n: number) =>
      `pending/11111111-1111-4111-8111-111111111111/2222222${n}-2222-4222-8222-222222222222.jpg`;

    it("accepts up to five server-issued paths", () => {
      expect(errorFor({ photos: [1, 2, 3, 4, 5].map(path) }, "photos")).toBeUndefined();
    });
    it("rejects more than five", () => {
      expect(errorFor({ photos: [1, 2, 3, 4, 5, 6].map(path) }, "photos")).toBe("tooManyPhotos");
    });
    it.each(["leads/other-lead/photo.jpg", "pending/../../secret.jpg", "https://evil.example/x.jpg"])(
      "rejects a path the server didn't issue: %s",
      (bad) => {
        expect(errorFor({ photos: [bad] }, "photos")).toBe("invalidPhoto");
      },
    );
  });
});

describe("leadSteps", () => {
  it("assigns every form field to exactly one step", () => {
    const stepFields = leadSteps.flatMap((s) => s.fields as readonly string[]);
    expect(new Set(stepFields).size).toBe(stepFields.length);
    expect([...stepFields].sort()).toEqual(Object.keys(emptyLead).sort());
  });
});

describe("submissionMetaSchema", () => {
  it("accepts honest metadata and rejects unknown locales", () => {
    expect(submissionMetaSchema.safeParse({ website: "", startedAt: 1, locale: "nl" }).success).toBe(true);
    expect(submissionMetaSchema.safeParse({ website: "", startedAt: 1, locale: "fr" }).success).toBe(false);
  });
});
