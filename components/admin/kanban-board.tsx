"use client";

import { useOptimistic, useTransition } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
  type KeyboardCoordinateGetter,
} from "@dnd-kit/core";
import { CSS } from "@dnd-kit/utilities";
import { GripVerticalIcon } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { Link } from "@/i18n/navigation";
import { updateLeadStatus } from "@/lib/actions/admin-leads";
import { leadStatuses, type LeadStatus } from "@/lib/lead-options";
import { cn } from "@/lib/utils";
import { statusDot } from "./status-badge";

export type PipelineLead = {
  id: string;
  owner_name: string;
  city: string;
  country: string;
  property_type: string;
  units: number;
  status: string;
};

type Move = { id: string; status: LeadStatus };

// Columns are w-64 (256px) + gap-4 (16px). One arrow press = one column,
// instead of dnd-kit's default 25px nudge (~11 presses per column).
const COLUMN_STEP = 272;
const columnCoordinates: KeyboardCoordinateGetter = (event, { currentCoordinates }) => {
  switch (event.code) {
    case "ArrowRight":
      return { ...currentCoordinates, x: currentCoordinates.x + COLUMN_STEP };
    case "ArrowLeft":
      return { ...currentCoordinates, x: currentCoordinates.x - COLUMN_STEP };
    case "ArrowDown":
      return { ...currentCoordinates, y: currentCoordinates.y + 48 };
    case "ArrowUp":
      return { ...currentCoordinates, y: currentCoordinates.y - 48 };
  }
  return undefined;
};

export function KanbanBoard({ leads }: { leads: PipelineLead[] }) {
  const t = useTranslations("Admin");
  const tType = useTranslations("PropertyType");
  const [, startTransition] = useTransition();

  // useOptimistic shows the move instantly. While the transition runs,
  // `board` is the optimistic version; when it ends, React falls back to
  // the `leads` prop. On success revalidatePath sends fresh props (card
  // stays); on failure the props are unchanged, so the card snaps back.
  const [board, applyMove] = useOptimistic(leads, (state: PipelineLead[], move: Move) =>
    state.map((l) => (l.id === move.id ? { ...l, status: move.status } : l)),
  );

  const sensors = useSensors(
    // 6px of movement before a drag starts, so clicks on links still work.
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: columnCoordinates }),
  );

  const nameOf = (id: string | number) => board.find((l) => l.id === id)?.owner_name ?? "";
  const statusName = (id: string | number | undefined) =>
    id && (leadStatuses as readonly string[]).includes(String(id)) ? t(`status.${id as LeadStatus}`) : "";

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over) return;
    const lead = board.find((l) => l.id === active.id);
    const status = over.id as LeadStatus;
    if (!lead || lead.status === status) return;

    startTransition(async () => {
      applyMove({ id: lead.id, status });
      // A network failure throws instead of returning { ok: false }; both
      // end the transition, so the optimistic move rolls back either way.
      const result = await updateLeadStatus(lead.id, status).catch(() => null);
      if (result?.ok) toast.success(t("pipeline.moved", { name: lead.owner_name, status: t(`status.${status}`) }));
      else toast.error(t("pipeline.failed"));
    });
  };

  return (
    <DndContext
      sensors={sensors}
      onDragEnd={onDragEnd}
      accessibility={{
        screenReaderInstructions: { draggable: t("pipeline.instructions") },
        announcements: {
          onDragStart: ({ active }) => t("pipeline.pickedUp", { name: nameOf(active.id) }),
          onDragOver: ({ active, over }) =>
            over ? t("pipeline.over", { name: nameOf(active.id), status: statusName(over.id) }) : undefined,
          onDragEnd: ({ active, over }) =>
            over
              ? t("pipeline.dropped", { name: nameOf(active.id), status: statusName(over.id) })
              : t("pipeline.cancelled", { name: nameOf(active.id) }),
          onDragCancel: ({ active }) => t("pipeline.cancelled", { name: nameOf(active.id) }),
        },
      }}
    >
      <div className="flex gap-4 overflow-x-auto pb-4">
        {leadStatuses.map((status) => {
          const items = board.filter((l) => l.status === status);
          return (
            <Column key={status} status={status} title={t(`status.${status}`)} count={items.length}>
              {items.length === 0 && <p className="px-1 py-4 text-center text-sm">{t("pipeline.empty")}</p>}
              {items.map((l) => (
                <Card
                  key={l.id}
                  lead={l}
                  meta={`${tType(l.property_type as "apartment")} · ${l.units}× · ${l.city} (${l.country})`}
                  openLabel={t("pipeline.open", { name: l.owner_name })}
                />
              ))}
            </Column>
          );
        })}
      </div>
    </DndContext>
  );
}

function Column({
  status,
  title,
  count,
  children,
}: {
  status: LeadStatus;
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });
  return (
    <section
      ref={setNodeRef}
      aria-label={title}
      className={cn(
        "flex w-64 shrink-0 flex-col gap-2 rounded-2xl border bg-stone-200/50 p-3 transition-colors",
        isOver ? "border-navy bg-stone-200" : "border-transparent",
      )}
    >
      <h2 className="flex items-center gap-2 px-1 font-sans text-sm font-semibold text-ink">
        <span aria-hidden="true" className={cn("size-2.5 rounded-full", statusDot[status])} />
        {title}
        <span className="ml-auto rounded-full bg-white px-2 text-xs font-medium">{count}</span>
      </h2>
      <ul className="flex min-h-24 flex-col gap-2">{children}</ul>
    </section>
  );
}

function Card({ lead, meta, openLabel }: { lead: PipelineLead; meta: string; openLabel: string }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } = useDraggable({
    id: lead.id,
  });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform) }}
      className={cn(
        "flex items-start gap-1 rounded-xl border border-stone-200 bg-white p-3 shadow-sm",
        isDragging && "relative z-10 shadow-lg ring-2 ring-navy",
      )}
    >
      {/* Separate drag handle: the card's link stays a normal link, and
          a button isn't nested inside another interactive element. */}
      <button
        ref={setActivatorNodeRef}
        type="button"
        className="-ml-1 mt-0.5 cursor-grab touch-none rounded p-0.5 text-slate outline-none hover:bg-stone focus-visible:ring-2 focus-visible:ring-ring active:cursor-grabbing"
        {...listeners}
        {...attributes}
        aria-label={lead.owner_name}
      >
        <GripVerticalIcon aria-hidden="true" className="size-4" />
      </button>
      <div className="min-w-0">
        <Link
          href={`/admin/leads/${lead.id}`}
          aria-label={openLabel}
          className="block truncate font-semibold text-navy outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          {lead.owner_name}
        </Link>
        <p className="mt-0.5 text-xs">{meta}</p>
      </div>
    </li>
  );
}
