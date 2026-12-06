"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm, useWatch, type FieldErrors } from "react-hook-form";
import { CheckIcon } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { submitLead, type SubmitLeadError } from "@/lib/actions/submit-lead";
import { approximateCoordinates } from "@/lib/geo";
import { readLeadDraft, writeLeadDraft } from "@/lib/lead-draft";
import { countries, propertyTypes, rentalStatuses, timelines } from "@/lib/lead-options";
import {
  emptyLead,
  leadSchema,
  leadSteps,
  type LeadData,
  type LeadField,
  type LeadFormInput,
} from "@/lib/validation/lead";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ChoiceGroup } from "./choice-group";
import { FormField } from "./form-field";
import { LocationPickerLoader } from "./location-picker-loader";
import { PhotoUpload } from "./photo-upload";

type LeadFormProps = {
  /** Prefill from the hero (?postcode=…&type=…). */
  initialValues: Partial<LeadFormInput>;
  /** 0-based step from ?step=…, so a language switch keeps your place. */
  initialStep: number;
};

const lastStep = leadSteps.length - 1;

function stepOfField(field: string) {
  return leadSteps.findIndex((s) => (s.fields as readonly string[]).includes(field));
}

export function LeadForm({ initialValues, initialStep }: LeadFormProps) {
  const t = useTranslations("LeadForm");
  const tType = useTranslations("PropertyType");
  const tTypeInfo = useTranslations("PropertyTypeInfo");
  const locale = useLocale();
  // Unique per mounted form: with cacheComponents, Next keeps recently
  // visited pages mounted (hidden) via <Activity>, so after a language
  // switch two copies of this form can exist. Fixed ids would collide and
  // labels could point at the hidden copy.
  const uid = useId();
  const fid = (name: string) => `${uid}-${name}`;

  const [step, setStep] = useState(initialStep);
  const [serverError, setServerError] = useState<SubmitLeadError["error"] | null>(null);
  const [isPending, startTransition] = useTransition();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const hasNavigated = useRef(false);
  const pendingFocus = useRef<LeadField | null>(null);
  const startedAt = useRef(0);
  const honeypotRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    trigger,
    reset,
    subscribe,
    control,
    getValues,
    setError,
    setFocus,
    setValue,
    formState: { errors },
  } = useForm<LeadFormInput, unknown, LeadData>({
    resolver: zodResolver(leadSchema),
    defaultValues: { ...emptyLead, ...initialValues },
    mode: "onTouched",
  });

  // Restore an unsent draft, then let explicit URL values (from the hero) win.
  useEffect(() => {
    startedAt.current = Date.now();
    const draft = readLeadDraft();
    if (draft) reset({ ...emptyLead, ...draft, ...initialValues, consent: false });
    // Only on mount: initialValues come from the URL the page was opened with.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Autosave every change. Consent is deliberately not persisted.
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values }) => {
          const draft: Partial<LeadFormInput> = { ...values };
          delete draft.consent;
          writeLeadDraft(draft);
        },
      }),
    [subscribe],
  );

  // Keep ?step in the URL (without a navigation) and move focus to the new
  // step's heading so screen-reader and keyboard users know where they are.
  useEffect(() => {
    const url = new URL(window.location.href);
    url.searchParams.set("step", String(step + 1));
    url.searchParams.delete("postcode");
    url.searchParams.delete("type");
    window.history.replaceState(null, "", url);

    if (pendingFocus.current) {
      setFocus(pendingFocus.current);
      pendingFocus.current = null;
    } else if (hasNavigated.current) {
      headingRef.current?.focus();
    }
  }, [step, setFocus]);

  const goTo = (next: number) => {
    hasNavigated.current = true;
    setServerError(null);
    setStep(next);
  };

  const next = async () => {
    const ok = await trigger([...leadSteps[step].fields], { shouldFocus: true });
    if (ok) goTo(step + 1);
  };

  // Errors on another step (only possible on final submit): jump there and
  // focus the first broken field once that step is visible.
  const showErrors = (fieldErrors: FieldErrors<LeadFormInput> | Partial<Record<LeadField, unknown>>) => {
    const first = leadSteps
      .flatMap((s) => s.fields as readonly LeadField[])
      .find((f) => f in fieldErrors && fieldErrors[f]);
    if (!first) return;
    const target = stepOfField(first);
    if (target !== step) {
      pendingFocus.current = first;
      goTo(target);
    } else {
      setFocus(first);
    }
  };

  const submit = () => {
    setServerError(null);
    startTransition(async () => {
      // Send the raw input: the server parses it with the same schema.
      const result = await submitLead(getValues(), {
        website: honeypotRef.current?.value ?? "",
        startedAt: startedAt.current,
        locale,
      });
      // submitLead redirects on success, so reaching here means an error.
      setServerError(result.error);
      if (result.fieldErrors) {
        for (const [field, message] of Object.entries(result.fieldErrors)) {
          setError(field as LeadField, { message });
        }
        showErrors(result.fieldErrors);
      }
    });
  };

  const onFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Enter inside a field on steps 1–3 means "next", not "submit".
    if (step < lastStep) void next();
    else void handleSubmit(submit, showErrors)();
  };

  const err = (field: LeadField) => {
    const key = errors[field]?.message;
    return key ? t(`errors.${key}` as "errors.required") : undefined;
  };
  const country = useWatch({ control, name: "country" });
  const photos = useWatch({ control, name: "photos" });
  const city = useWatch({ control, name: "city" });
  const lat = useWatch({ control, name: "lat" });
  const lng = useWatch({ control, name: "lng" });
  const pin = lat != null && lng != null ? { lat, lng } : null;
  // Where the map looks before a pin is placed: the typed city, else the country.
  const cityCentre = approximateCoordinates(city ?? "");
  const mapCenter: [number, number] = cityCentre
    ? [cityCentre.lat, cityCentre.lng]
    : country === "DE"
      ? [51.1657, 10.4515]
      : [52.1326, 5.2913];
  const mapZoom = cityCentre ? 13 : 7;
  const setPin = (value: { lat: number; lng: number } | null) => {
    setValue("lat", value?.lat, { shouldDirty: true });
    setValue("lng", value?.lng, { shouldDirty: true });
  };
  const stepId = leadSteps[step].id;

  return (
    <form onSubmit={onFormSubmit} noValidate className="space-y-8">
      {/* Progress */}
      <nav aria-label={t("progressLabel")}>
        <ol className="grid grid-cols-4 gap-2">
          {leadSteps.map((s, i) => (
            <li
              key={s.id}
              aria-current={i === step ? "step" : undefined}
              className="space-y-2"
            >
              <span
                className={cn(
                  "block h-1.5 rounded-full transition-colors",
                  i <= step ? "bg-navy" : "bg-stone-200",
                )}
              />
              <span
                className={cn(
                  "flex items-center gap-1 text-xs sm:text-sm",
                  i === step ? "font-semibold text-navy" : "text-slate",
                )}
              >
                {i < step && <CheckIcon aria-hidden="true" className="size-3.5 text-success" />}
                {t(`steps.${s.id}`)}
              </span>
            </li>
          ))}
        </ol>
      </nav>

      <div className="space-y-1">
        <p className="text-sm font-semibold uppercase tracking-wide text-brick-700">
          {t("stepOf", { current: step + 1, total: leadSteps.length })}
        </p>
        <h2 ref={headingRef} tabIndex={-1} className="text-2xl outline-none sm:text-3xl">
          {t(`steps.${stepId}`)}
        </h2>
      </div>

      {serverError && (
        <div role="alert" className="rounded-xl border border-error/40 bg-error/5 p-4 text-sm font-medium text-error">
          {t(`serverErrors.${serverError}`)}
        </div>
      )}

      {/* All steps stay mounted (hidden) so values and refs persist. */}
      <div hidden={step !== 0} className="space-y-6">
        <ChoiceGroup
          idPrefix={uid}
          name="propertyType"
          legend={t("fields.propertyType")}
          register={register("propertyType")}
          error={err("propertyType")}
          options={propertyTypes.map((v) => ({ value: v, label: tType(v), description: tTypeInfo(v) }))}
        />
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField id={fid("units")} label={t("fields.units")} hint={t("fields.unitsHint")} error={err("units")}>
            {(aria) => <Input {...aria} {...register("units")} inputMode="numeric" className="h-11 text-base" />}
          </FormField>
          <FormField id={fid("monthlyRent")}
            label={t("fields.monthlyRent")}
            hint={t("fields.monthlyRentHint")}
            error={err("monthlyRent")}
          >
            {(aria) => (
              <Input {...aria} {...register("monthlyRent")} inputMode="decimal" placeholder="€" className="h-11 text-base" />
            )}
          </FormField>
        </div>
        <ChoiceGroup
          idPrefix={uid}
          name="rentalStatus"
          legend={t("fields.rentalStatus")}
          register={register("rentalStatus")}
          error={err("rentalStatus")}
          columns={3}
          options={rentalStatuses.map((v) => ({ value: v, label: t(`rentalStatus.${v}`) }))}
        />
      </div>

      <div hidden={step !== 1} className="space-y-6">
        <ChoiceGroup
          idPrefix={uid}
          name="country"
          legend={t("fields.country")}
          register={register("country", { onChange: () => void trigger("postcode") })}
          error={err("country")}
          options={countries.map((v) => ({ value: v, label: t(`country.${v}`) }))}
        />
        <FormField id={fid("street")} label={t("fields.street")} error={err("street")}>
          {(aria) => <Input {...aria} {...register("street")} autoComplete="street-address" className="h-11 text-base" />}
        </FormField>
        <div className="grid gap-6 sm:grid-cols-[1fr_1.5fr]">
          <FormField id={fid("postcode")}
            label={t("fields.postcode")}
            hint={country === "DE" ? t("fields.postcodeHintDE") : t("fields.postcodeHintNL")}
            error={err("postcode")}
          >
            {(aria) => <Input {...aria} {...register("postcode")} autoComplete="postal-code" className="h-11 text-base" />}
          </FormField>
          <FormField id={fid("city")} label={t("fields.city")} error={err("city")}>
            {(aria) => <Input {...aria} {...register("city")} autoComplete="address-level2" className="h-11 text-base" />}
          </FormField>
        </div>
        <div className="space-y-2">
          <p className="text-sm font-semibold text-ink">{t("fields.location")}</p>
          <p className="text-sm">{t("fields.locationHint")}</p>
          {/* Mounted only on this step: Leaflet can't measure a hidden container. */}
          {step === 1 && (
            <LocationPickerLoader
              value={pin}
              center={mapCenter}
              zoom={mapZoom}
              onChange={setPin}
              label={t("fields.mapLabel")}
            />
          )}
          {pin && (
            <p className="flex items-center gap-3 text-sm" role="status">
              <span className="font-medium text-success">{t("fields.locationSet")}</span>
              <button
                type="button"
                onClick={() => setPin(null)}
                className="rounded font-semibold text-navy underline underline-offset-2 outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {t("fields.removePin")}
              </button>
            </p>
          )}
        </div>
      </div>

      <div hidden={step !== 2} className="space-y-6">
        <ChoiceGroup
          idPrefix={uid}
          name="timeline"
          legend={t("fields.timeline")}
          register={register("timeline")}
          error={err("timeline")}
          options={timelines.map((v) => ({ value: v, label: t(`timeline.${v}`) }))}
        />
        <FormField id={fid("message")} label={t("fields.message")} hint={t("fields.messageHint")} error={err("message")}>
          {(aria) => <Textarea {...aria} {...register("message")} rows={5} className="text-base" />}
        </FormField>
        <PhotoUpload
          value={photos ?? []}
          onChange={(paths) => setValue("photos", paths, { shouldDirty: true, shouldValidate: true })}
          error={errors.photos ? t(`errors.${errors.photos.message ?? "invalidPhoto"}` as "errors.required") : undefined}
        />
      </div>

      <div hidden={step !== 3} className="space-y-6">
        <FormField id={fid("ownerName")} label={t("fields.ownerName")} error={err("ownerName")}>
          {(aria) => <Input {...aria} {...register("ownerName")} autoComplete="name" className="h-11 text-base" />}
        </FormField>
        <div className="grid gap-6 sm:grid-cols-2">
          <FormField id={fid("email")} label={t("fields.email")} error={err("email")}>
            {(aria) => (
              <Input {...aria} {...register("email")} type="email" autoComplete="email" className="h-11 text-base" />
            )}
          </FormField>
          <FormField id={fid("phone")} label={t("fields.phone")} hint={t("fields.phoneHint")} error={err("phone")}>
            {(aria) => <Input {...aria} {...register("phone")} type="tel" autoComplete="tel" className="h-11 text-base" />}
          </FormField>
        </div>
        <div className="space-y-1.5">
          <label htmlFor={fid("consent")} className="flex cursor-pointer items-start gap-3 text-sm text-ink">
            <input
              id={fid("consent")}
              type="checkbox"
              aria-invalid={Boolean(errors.consent)}
              aria-describedby={errors.consent ? fid("consent-error") : undefined}
              className="mt-0.5 size-4 shrink-0 accent-navy"
              {...register("consent")}
            />
            <span>
              {t.rich("fields.consent", {
                link: (chunks) => (
                  <Link href="/privacy" className="font-semibold underline underline-offset-2" target="_blank">
                    {chunks}
                  </Link>
                ),
              })}
            </span>
          </label>
          {errors.consent && (
            <p id={fid("consent-error")} className="text-sm font-medium text-error">
              {err("consent")}
            </p>
          )}
        </div>
      </div>

      {/* Honeypot: invisible to people, tempting for bots. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label htmlFor={fid("website")}>{t("fields.honeypot")}</label>
        <input ref={honeypotRef} id={fid("website")} name="website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-stone-200 pt-6 sm:flex-row sm:justify-between">
        {step > 0 ? (
          <Button type="button" variant="outline" size="lg" className="h-12 px-6 text-base" onClick={() => goTo(step - 1)}>
            {t("back")}
          </Button>
        ) : (
          <span />
        )}
        {step < lastStep ? (
          <Button type="submit" size="lg" className="h-12 px-8 text-base">
            {t("next")}
          </Button>
        ) : (
          <Button type="submit" variant="cta" size="lg" className="h-12 px-8 text-base" disabled={isPending}>
            {isPending ? t("submitting") : t("submit")}
          </Button>
        )}
      </div>
    </form>
  );
}
