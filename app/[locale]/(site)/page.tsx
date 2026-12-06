import { getTranslations } from "next-intl/server";

// Temporary placeholder. Replaced by the real home page in A2.
export default async function HomePage() {
  const t = await getTranslations("TestPage");

  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <h1 className="text-4xl">{t("title")}</h1>
    </div>
  );
}
