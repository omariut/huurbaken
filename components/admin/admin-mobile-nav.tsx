"use client";

import { useState } from "react";
import { MenuIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { AdminNav } from "./admin-nav";

export function AdminMobileNav({ footer }: { footer: React.ReactNode }) {
  const t = useTranslations("Admin");
  const [open, setOpen] = useState(false);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon-lg" className="text-stone hover:bg-navy-700 hover:text-stone">
          <MenuIcon className="size-6" />
          <span className="sr-only">{t("nav.openMenu")}</span>
        </Button>
      </SheetTrigger>
      <SheetContent
        side="left"
        closeLabel={t("nav.closeMenu")}
        className="gap-6 bg-navy p-5 text-stone [--ring:var(--color-amber)]"
      >
        <SheetTitle className="font-heading text-lg text-stone">{t("brand")}</SheetTitle>
        <AdminNav onNavigate={() => setOpen(false)} />
        <div className="mt-auto">{footer}</div>
      </SheetContent>
    </Sheet>
  );
}
