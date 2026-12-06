import { getTranslations } from "next-intl/server";

// Replaced by the stats dashboard in A7.
export default async function AdminDashboardPage() {
  const t = await getTranslations("Admin.nav");
  return <h1 className="text-3xl">{t("dashboard")}</h1>;
}
