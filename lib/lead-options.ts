// Allowed values mirror the CHECK constraints in the leads table (CLAUDE.md §6).
export const propertyTypes = [
  "single_family",
  "apartment",
  "multi_family",
  "mixed_use",
  "portfolio",
] as const;
export type PropertyType = (typeof propertyTypes)[number];

export const rentalStatuses = ["fully_rented", "partially_rented", "vacant"] as const;
export type RentalStatus = (typeof rentalStatuses)[number];

export const timelines = ["asap", "3_months", "6_months", "exploring"] as const;
export type Timeline = (typeof timelines)[number];

export const countries = ["NL", "DE"] as const;
export type Country = (typeof countries)[number];

export const leadStatuses = ["new", "contacted", "viewing", "offer", "bought", "lost"] as const;
export type LeadStatus = (typeof leadStatuses)[number];
