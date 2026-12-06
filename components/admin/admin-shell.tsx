import { ExternalLinkIcon, LogOutIcon } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { signOut } from "@/lib/actions/auth";
import { LanguageSwitch } from "@/components/site/language-switch";
import { LogoIcon } from "@/components/site/logo";
import { Toaster } from "@/components/ui/sonner";
import { AdminMobileNav } from "./admin-mobile-nav";
import { AdminNav } from "./admin-nav";

export async function AdminShell({ email, children }: { email: string; children: React.ReactNode }) {
  const t = await getTranslations("Admin");
  const locale = (await getLocale()) as "nl" | "en";

  const footer = (
    <div className="space-y-4 border-t border-stone/15 pt-4 text-sm">
      <div className="text-stone">
        <LanguageSwitch />
      </div>
      <p className="truncate text-stone/70">
        {t("signedInAs")} <span className="text-stone">{email}</span>
      </p>
      <div className="flex flex-col gap-1">
        <Link
          href="/"
          className="flex items-center gap-2 rounded px-1 py-1 text-stone/80 outline-none hover:text-stone focus-visible:ring-2 focus-visible:ring-amber"
        >
          <ExternalLinkIcon aria-hidden="true" className="size-4" />
          {t("nav.viewSite")}
        </Link>
        {/* A form, so sign-out is a POST and works without JS. */}
        <form action={signOut.bind(null, locale)}>
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded px-1 py-1 text-left text-stone/80 outline-none hover:text-stone focus-visible:ring-2 focus-visible:ring-amber"
          >
            <LogOutIcon aria-hidden="true" className="size-4" />
            {t("signOut")}
          </button>
        </form>
      </div>
    </div>
  );

  const brand = (
    <Link href="/admin" className="flex items-center gap-2 rounded text-stone outline-none focus-visible:ring-2 focus-visible:ring-amber">
      <LogoIcon className="size-7" />
      <span className="font-heading text-lg font-semibold">{t("brand")}</span>
    </Link>
  );

  return (
    <div className="flex min-h-dvh flex-1 flex-col lg:flex-row">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col gap-8 bg-navy p-5 lg:flex">
        {brand}
        <AdminNav />
        <div className="mt-auto">{footer}</div>
      </aside>
      <header className="flex h-14 items-center justify-between bg-navy px-4 lg:hidden">
        {brand}
        <AdminMobileNav footer={footer} />
      </header>
      <main id="main" className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        {children}
      </main>
      <Toaster position="bottom-right" richColors />
    </div>
  );
}
