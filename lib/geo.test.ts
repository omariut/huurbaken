import { describe, expect, it } from "vitest";
import { approximateCoordinates } from "./geo";

describe("approximateCoordinates", () => {
  it("finds known cities regardless of case and spacing", () => {
    expect(approximateCoordinates("  AMSTERDAM ")).toEqual({ lat: 52.3676, lng: 4.9041 });
  });

  it("knows English and transliterated German spellings", () => {
    expect(approximateCoordinates("Cologne")).toEqual(approximateCoordinates("Köln"));
    expect(approximateCoordinates("Muenchen")).toEqual(approximateCoordinates("München"));
  });

  it("returns null for unknown places instead of guessing", () => {
    expect(approximateCoordinates("Atlantis")).toBeNull();
  });
});
