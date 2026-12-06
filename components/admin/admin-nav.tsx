"use client";

import { KanbanIcon, LayoutDashboardIcon, ListIcon, MapIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { cn } from "@/lib/utils";

const items = [
  { href: "/admin", key: "dashboard", icon: LayoutDashboardIcon, exact: true },
  { href: "/admin/leads", key: "leads", icon: ListIcon, exact: false },
  { href: "/admin/pipeline", key: "pipeline", icon: KanbanIcon, exact: false },
  { href: "/admin/map", key: "map", icon: MapIcon, exact: false },
] as const;

export function AdminNav({ onNavigate }: { onNavigate?: () => void }) {
  const t = useTranslations("Admin.nav");
  const pathname = usePathname();

  return (
    <nav aria-label={t("label")}>
      <ul className="space-y-1">
        {items.map(({ href, key, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <li key={href}>
              <Link
                href={href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium outline-none transition-colors focus-visible:ring-2 focus-visible:ring-amber",
                  active ? "bg-navy-700 text-stone" : "text-stone/75 hover:bg-navy-700/60 hover:text-stone",
                )}
              >
                <Icon aria-hidden="true" className="size-4" />
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
