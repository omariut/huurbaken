import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("Admin");
  return { title: t("metaTitle"), robots: { index: false, follow: false } };
}

export default function AdminRootLayout({ children }: LayoutProps<"/[locale]/admin">) {
  return <div className="flex min-h-full flex-1 flex-col bg-stone">{children}</div>;
}
