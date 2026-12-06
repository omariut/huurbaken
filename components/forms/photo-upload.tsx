"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ImagePlusIcon, Loader2Icon, XIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { createPhotoUploadTickets } from "@/lib/actions/lead-photos";
import { MAX_PHOTO_BYTES, MAX_PHOTOS, PHOTO_BUCKET, PHOTO_TYPES } from "@/lib/lead-photos";
import { createClient } from "@/lib/supabase/client";

type PhotoUploadProps = {
  value: string[];
  onChange: (paths: string[]) => void;
  error?: string;
};

// Picks images, gets signed upload tickets from the server, uploads each
// file directly to Supabase Storage, and stores only the resulting paths
// in the form. Previews use local object URLs (nothing re-downloaded).
export function PhotoUpload({ value, onChange, error }: PhotoUploadProps) {
  const t = useTranslations("LeadForm.photos");
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  // Revoke object URLs on unmount to free memory.
  const previewsRef = useRef(previews);
  useEffect(() => {
    previewsRef.current = previews;
  }, [previews]);
  useEffect(() => () => Object.values(previewsRef.current).forEach(URL.revokeObjectURL), []);

  const onFiles = async (list: FileList | null) => {
    const files = Array.from(list ?? []);
    if (inputRef.current) inputRef.current.value = ""; // allow re-picking the same file
    if (!files.length) return;
    setMessage(null);

    if (value.length + files.length > MAX_PHOTOS) return setMessage(t("errors.tooMany"));
    for (const f of files) {
      if (!(PHOTO_TYPES as readonly string[]).includes(f.type)) return setMessage(t("errors.wrongType", { name: f.name }));
      if (f.size > MAX_PHOTO_BYTES) return setMessage(t("errors.tooLarge", { name: f.name }));
    }

    setBusy(true);
    try {
      const result = await createPhotoUploadTickets(files.map((f) => ({ type: f.type, size: f.size })));
      if (!result.ok) return setMessage(t(result.error === "rateLimited" ? "errors.rateLimited" : "errors.failed"));

      const storage = createClient().storage.from(PHOTO_BUCKET);
      const uploaded = await Promise.all(
        result.tickets.map(async (ticket, i) => {
          const { error: upErr } = await storage.uploadToSignedUrl(ticket.path, ticket.token, files[i], {
            contentType: files[i].type,
          });
          return upErr ? null : { path: ticket.path, url: URL.createObjectURL(files[i]) };
        }),
      );
      const ok = uploaded.filter((u): u is { path: string; url: string } => u !== null);
      if (ok.length < files.length) setMessage(t("errors.failed"));
      setPreviews((p) => ({ ...p, ...Object.fromEntries(ok.map((u) => [u.path, u.url])) }));
      onChange([...value, ...ok.map((u) => u.path)]);
    } catch {
      setMessage(t("errors.failed"));
    } finally {
      setBusy(false);
    }
  };

  const remove = (path: string) => {
    if (previews[path]) URL.revokeObjectURL(previews[path]);
    onChange(value.filter((p) => p !== path));
  };

  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const shownError = message ?? error;

  return (
    <div className="space-y-2">
      <p id={`${id}-label`} className="text-sm font-semibold text-ink">{t("label")}</p>
      <p id={hintId} className="text-sm">{t("hint")}</p>

      {value.length > 0 && (
        <ul className="flex flex-wrap gap-3" aria-label={t("uploaded", { count: value.length })}>
          {value.map((path, i) => (
            <li key={path} className="relative">
              {previews[path] ? (
                // Local blob preview: next/image can't optimize object URLs.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={previews[path]} alt={t("photo", { n: i + 1 })} className="size-20 rounded-lg border border-stone-200 object-cover" />
              ) : (
                <span className="flex size-20 items-center justify-center rounded-lg border border-stone-200 bg-stone text-xs">
                  {t("photo", { n: i + 1 })}
                </span>
              )}
              <button
                type="button"
                onClick={() => remove(path)}
                className="absolute -right-2 -top-2 flex size-6 items-center justify-center rounded-full bg-navy text-stone outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <XIcon aria-hidden="true" className="size-3.5" />
                <span className="sr-only">{t("remove", { n: i + 1 })}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {value.length < MAX_PHOTOS && (
        <label
          htmlFor={`${id}-input`}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-stone-200 bg-white px-4 py-5 text-sm font-semibold text-navy hover:border-navy/40 has-focus-visible:ring-3 has-focus-visible:ring-ring/50"
        >
          {busy ? <Loader2Icon aria-hidden="true" className="size-5 animate-spin" /> : <ImagePlusIcon aria-hidden="true" className="size-5" />}
          {busy ? t("uploading") : t("add")}
          <input
            ref={inputRef}
            id={`${id}-input`}
            type="file"
            accept={PHOTO_TYPES.join(",")}
            multiple
            disabled={busy}
            aria-describedby={shownError ? `${errorId} ${hintId}` : hintId}
            className="sr-only"
            onChange={(e) => void onFiles(e.target.files)}
          />
        </label>
      )}

      {/* Announce upload results/errors to screen readers. */}
      <p id={errorId} role="status" className="text-sm font-medium text-error">
        {shownError}
      </p>
    </div>
  );
}
