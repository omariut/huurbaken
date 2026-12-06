import { z } from "zod";
import { countries, propertyTypes, rentalStatuses, timelines } from "@/lib/lead-options";
import { MAX_PHOTOS, PENDING_PHOTO_PATH } from "@/lib/lead-photos";

// One schema for the browser (react-hook-form) and the server action.
// Messages are translation keys ("LeadForm.errors.<key>"), not text, so
// the same schema produces Dutch or English errors depending on the UI.

const requiredText = (max: number) =>
  z.string().trim().min(1, "required").max(max, "tooLong");
const optionalText = (max: number) => z.string().trim().max(max, "tooLong");

export const leadSchema = z
  .object({
    // Step 1: property
    propertyType: z.enum(propertyTypes, { error: "invalidOption" }),
    // Form inputs are strings; transform to numbers after validating.
    units: z
      .string()
      .trim()
      .regex(/^\d+$/, "invalidNumber")
      .transform(Number)
      .pipe(z.number().min(1, "min1").max(1000, "tooHigh")),
    rentalStatus: z.enum(rentalStatuses, { error: "invalidOption" }),
    monthlyRent: z
      .string()
      .trim()
      .regex(/^(\d{1,9}([.,]\d{1,2})?)?$/, "invalidNumber")
      .transform((v) => (v === "" ? undefined : Number(v.replace(",", ".")))),
    // Step 2: location
    street: optionalText(160),
    // Free text: owners know their postcode better than any regex (and
    // formats differ per country). Required so the team can locate it.
    postcode: requiredText(20),
    city: requiredText(100),
    country: z.enum(countries, { error: "invalidOption" }),
    // Optional exact location from the map pin on step 2. Without it, the
    // server falls back to an approximate city centre (lib/geo.ts).
    lat: z.number().min(-90).max(90).optional(),
    lng: z.number().min(-180).max(180).optional(),
    // Step 3: timeline
    timeline: z.enum(timelines, { error: "invalidOption" }),
    message: optionalText(2000),
    // Storage paths issued by createPhotoUploadTickets (optional, max 5).
    photos: z.array(z.string().regex(PENDING_PHOTO_PATH, "invalidPhoto")).max(MAX_PHOTOS, "tooManyPhotos"),
    // Step 4: contact
    ownerName: requiredText(120),
    email: z.string().trim().min(1, "required").max(254, "tooLong").pipe(z.email("invalidEmail")),
    phone: z
      .string()
      .trim()
      .regex(/^([+\d][\d\s\-()/]{5,24})?$/, "invalidPhone"),
    consent: z.boolean().refine((v) => v, "consentRequired"),
  });

export type LeadFormInput = z.input<typeof leadSchema>;
export type LeadData = z.output<typeof leadSchema>;
export type LeadField = keyof LeadFormInput;

/** Fields validated per form step, in order. */
export const leadSteps = [
  { id: "property", fields: ["propertyType", "units", "rentalStatus", "monthlyRent"] },
  { id: "location", fields: ["street", "postcode", "city", "country", "lat", "lng"] },
  { id: "timeline", fields: ["timeline", "message", "photos"] },
  { id: "contact", fields: ["ownerName", "email", "phone", "consent"] },
] as const satisfies readonly { id: string; fields: readonly LeadField[] }[];

export const emptyLead: LeadFormInput = {
  propertyType: "" as LeadFormInput["propertyType"],
  units: "1",
  rentalStatus: "" as LeadFormInput["rentalStatus"],
  monthlyRent: "",
  street: "",
  postcode: "",
  city: "",
  country: "NL",
  lat: undefined,
  lng: undefined,
  timeline: "" as LeadFormInput["timeline"],
  message: "",
  photos: [],
  ownerName: "",
  email: "",
  phone: "",
  consent: false,
};

// Anti-spam metadata sent alongside the form values (not stored).
export const submissionMetaSchema = z.object({
  website: z.string().max(200), // honeypot: must stay empty
  startedAt: z.number().int().positive(), // ms timestamp when the form mounted
  locale: z.enum(["nl", "en"]),
});
export type SubmissionMeta = z.infer<typeof submissionMetaSchema>;
