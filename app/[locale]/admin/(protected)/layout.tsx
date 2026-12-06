import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getLocale, getTranslations } from "next-intl/server";
import { getPathname } from "@/i18n/navigation";
import { signOut } from "@/lib/actions/auth";
import { getAdminSession } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";
import { Button } from "@/components/ui/button";

// The gate reads cookies (request-time data), so with cacheComponents it
// must sit inside <Suspense>. Everything under (protected) renders only
// after these checks pass on the server.
async function AdminGate({ children }: { children: React.ReactNode }) {
  const locale = (await getLocale()) as "nl" | "en";
  const session = await getAdminSession();

  if (session.status === "signedOut") {
    redirect(getPathname({ href: "/admin/login", locale }));
  }

  if (session.status === "forbidden") {
    const t = await getTranslations("Admin");
    return (
      <main className="flex flex-1 items-center justify-center p-4">
        <div className="max-w-md space-y-4 rounded-2xl border border-stone-200 bg-white p-8 text-center">
          <h1 className="text-2xl">{t("noAccess.title")}</h1>
          <p>{t("noAccess.body", { email: session.email })}</p>
          <form action={signOut.bind(null, locale)}>
            <Button type="submit" variant="outline">
              {t("signOut")}
            </Button>
          </form>
        </div>
      </main>
    );
  }

  return <AdminShell email={session.email}>{children}</AdminShell>;
}

async function GateFallback() {
  const t = await getTranslations("Admin");
  return (
    <div role="status" className="flex flex-1 items-center justify-center p-8 text-sm">
      {t("loading")}
    </div>
  );
}

export default function ProtectedLayout({ children }: LayoutProps<"/[locale]/admin">) {
  return (
    <Suspense fallback={<GateFallback />}>
      <AdminGate>{children}</AdminGate>
    </Suspense>
  );
}
