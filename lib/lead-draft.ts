import type { LeadFormInput } from "@/lib/validation/lead";

// Unsent form answers are kept only in this browser (see privacy page).
export const LEAD_DRAFT_KEY = "huurbaken:lead-draft:v1";

export function readLeadDraft(): Partial<LeadFormInput> | null {
  try {
    const raw = window.localStorage.getItem(LEAD_DRAFT_KEY);
    return raw ? (JSON.parse(raw) as Partial<LeadFormInput>) : null;
  } catch {
    return null; // private mode, quota or corrupt JSON: just start fresh
  }
}

export function writeLeadDraft(values: Partial<LeadFormInput>) {
  try {
    window.localStorage.setItem(LEAD_DRAFT_KEY, JSON.stringify(values));
  } catch {
    /* storage unavailable: autosave is a nice-to-have */
  }
}

export function clearLeadDraft() {
  try {
    window.localStorage.removeItem(LEAD_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
