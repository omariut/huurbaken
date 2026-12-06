"use client";

import { useState, useTransition } from "react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { updateLeadStatus } from "@/lib/actions/admin-leads";
import { leadStatuses, type LeadStatus } from "@/lib/lead-options";

export function StatusChanger({ leadId, status }: { leadId: string; status: LeadStatus }) {
  const t = useTranslations("Admin");
  const [value, setValue] = useState(status);
  const [pending, startTransition] = useTransition();

  const change = (next: LeadStatus) => {
    const previous = value;
    setValue(next);
    startTransition(async () => {
      const result = await updateLeadStatus(leadId, next).catch(() => null);
      if (result?.ok) {
        toast.success(t("detail.statusSaved", { status: t(`status.${next}`) }));
      } else {
        setValue(previous); // roll back the select
        toast.error(t("detail.statusFailed"));
      }
    });
  };

  return (
    <label className="block space-y-1.5 text-sm font-semibold text-ink">
      {t("detail.statusLabel")}
      <select
        value={value}
        disabled={pending}
        aria-busy={pending}
        onChange={(e) => change(e.target.value as LeadStatus)}
        className="h-11 w-full rounded-lg border border-input bg-white px-3 text-base font-normal text-ink outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
      >
        {leadStatuses.map((s) => (
          <option key={s} value={s}>
            {t(`status.${s}`)}
          </option>
        ))}
      </select>
    </label>
  );
}
