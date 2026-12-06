import { getTranslations } from "next-intl/server";
import { getPipelineLeads } from "@/lib/admin/leads";
import { KanbanBoard } from "@/components/admin/kanban-board";

export default async function PipelinePage() {
  const t = await getTranslations("Admin.pipeline");
  const leads = await getPipelineLeads();

  return (
    <div className="space-y-6">
      <header className="max-w-3xl">
        <h1 className="text-3xl">{t("title")}</h1>
        <p className="mt-1 text-sm">{t("intro")}</p>
      </header>
      <KanbanBoard leads={leads} />
    </div>
  );
}
