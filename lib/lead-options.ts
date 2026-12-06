// Allowed values mirror the CHECK constraints in the leads table (CLAUDE.md §6).
export const propertyTypes = [
  "single_family",
  "apartment",
  "multi_family",
  "mixed_use",
  "portfolio",
] as const;
export type PropertyType = (typeof propertyTypes)[number];
