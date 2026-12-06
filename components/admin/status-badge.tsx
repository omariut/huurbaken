import { useTranslations } from "next-intl";
import type { LeadStatus } from "@/lib/lead-options";
import { cn } from "@/lib/utils";

// The colored dot is decoration; the text label carries the meaning, so
// the badge works for color-blind users and keeps text contrast high.
export const statusDot: Record<LeadStatus, string> = {
  new: "bg-amber",
  contacted: "bg-navy-700",
  viewing: "bg-brick",
  offer: "bg-navy",
  bought: "bg-success",
  lost: "bg-slate",
};

export function StatusBadge({ status, className }: { status: LeadStatus; className?: string }) {
  const t = useTranslations("Admin.status");
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-xs font-medium text-ink",
        className,
      )}
    >
      <span aria-hidden="true" className={cn("size-2 rounded-full", statusDot[status])} />
      {t(status)}
    </span>
  );
}
