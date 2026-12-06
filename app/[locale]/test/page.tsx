import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

// Temporary second page to verify the language switch keeps the current path.
export default async function TestPage2() {
  const t = await getTranslations("TestPage2");

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-6 p-8">
      <h1 className="text-3xl font-semibold">{t("title")}</h1>
      <Link href="/" className="underline underline-offset-4">
        {t("back")}
      </Link>
    </main>
  );
}
