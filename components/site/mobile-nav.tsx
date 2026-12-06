"use client";

import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { LanguageSwitch } from "./language-switch";
import { NavLinks } from "./nav-links";

// Radix Dialog (under Sheet) handles the focus trap, Escape to close and
// returning focus to the trigger; we only control `open` so links can close it.
export function MobileNav() {
  const t = useTranslations("Header");
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="icon-lg"
          className="text-stone hover:bg-navy-700 hover:text-stone"
        >
          <MenuIcon className="size-6" />
          <span className="sr-only">{t("openMenu")}</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="right" closeLabel={t("closeMenu")} className="gap-8 p-6">
        <SheetTitle className="font-heading text-xl text-navy">
          {t("menuTitle")}
        </SheetTitle>
        <nav aria-label={t("primaryNav")}>
          <NavLinks
            onNavigate={close}
            className="flex flex-col gap-1 text-lg"
            linkClassName="block px-1 py-2 text-ink"
          />
        </nav>
        <Button asChild variant="cta" size="lg" className="h-11 text-base">
          <Link href="/get-an-offer" onClick={close}>
            {t("cta")}
          </Link>
        </Button>
        <div className="text-ink">
          <LanguageSwitch />
        </div>
      </SheetContent>
    </Sheet>
  );
}
