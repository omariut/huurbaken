"use client";

import { useActionState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { addLeadNote, type NoteState } from "@/lib/actions/admin-leads";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function NoteForm({ leadId }: { leadId: string }) {
  const t = useTranslations("Admin.detail");
  const [state, formAction, pending] = useActionState<NoteState, FormData>(addLeadNote, null);
  const formRef = useRef<HTMLFormElement>(null);

  // React to each result exactly once (`at` is new on every success).
  useEffect(() => {
    if (!state) return;
    if (state.ok) {
      formRef.current?.reset();
      toast.success(t("noteSaved"));
    } else {
      toast.error(t("noteFailed"));
    }
  }, [state, t]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <input type="hidden" name="leadId" value={leadId} />
      <label htmlFor="note-body" className="block text-sm font-semibold text-ink">
        {t("noteLabel")}
      </label>
      <Textarea id="note-body" name="body" required maxLength={5000} rows={3} placeholder={t("notePlaceholder")} />
      <Button type="submit" disabled={pending}>
        {pending ? t("adding") : t("addNote")}
      </Button>
    </form>
  );
}
