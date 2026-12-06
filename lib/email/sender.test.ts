import { describe, expect, it } from "vitest";
import { senderFrom } from "./sender";

describe("senderFrom", () => {
  it("always uses Huurbaken as the sender name", () => {
    expect(senderFrom("onboarding@resend.dev")).toBe("Huurbaken <onboarding@resend.dev>");
    expect(senderFrom("Onboarding <onboarding@resend.dev>")).toBe("Huurbaken <onboarding@resend.dev>");
    expect(senderFrom("Huurbaken <hallo@huurbaken.example>")).toBe("Huurbaken <hallo@huurbaken.example>");
  });

  it("falls back to Resend's test address when unset", () => {
    expect(senderFrom(undefined)).toBe("Huurbaken <onboarding@resend.dev>");
    expect(senderFrom("  ")).toBe("Huurbaken <onboarding@resend.dev>");
  });
});
