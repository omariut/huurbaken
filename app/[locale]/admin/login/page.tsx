import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { LoginForm } from "@/components/admin/login-form";
import { Logo } from "@/components/site/logo";

export default async function AdminLoginPage() {
  const t = await getTranslations("Admin.login");

  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-8">
        <div className="flex justify-center">
          <Logo />
        </div>
        <div className="space-y-6 rounded-2xl border border-stone-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="space-y-1">
            <h1 className="text-2xl">{t("title")}</h1>
            <p className="text-sm">{t("intro")}</p>
          </div>
          <LoginForm />
        </div>
        <p className="text-center text-sm">
          <Link href="/" className="underline underline-offset-4">
            {t("backToSite")}
          </Link>
        </p>
      </div>
    </main>
  );
}
