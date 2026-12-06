"use client";

import { useEffect } from "react";
import { clearLeadDraft } from "@/lib/lead-draft";

// Rendered on the thank-you page: the lead is stored, so drop the draft.
export function ClearLeadDraft() {
  useEffect(() => clearLeadDraft(), []);
  return null;
}
