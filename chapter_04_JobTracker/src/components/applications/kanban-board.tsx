"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  closestCorners,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { MapPin, Star } from "lucide-react";
import { STAGES, STAGE_LABELS } from "@/types";
import { StageBadge } from "@/components/applications/stage-badge";
import { cn } from "@/lib/utils";
import type { ApplicationWithRelations } from "@/lib/repositories/applications";
import type { ApplicationStage } from "@prisma/client";

export function KanbanBoard({ applications }: { applications: ApplicationWithRelations[] }) {
  const router = useRouter();
  const [activeId, setActiveId] = useState<string | null>(null);
  const [optimistic, setOptimistic] = useState<Record<string, ApplicationStage>>({});

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } })
  );

  const byStage = useCallback(
    (stage: ApplicationStage) =>
      applications.filter((a) => (optimistic[a.id] ?? a.stage) === stage),
    [applications, optimistic]
  );

  const activeApp = applications.find((a) => a.id === activeId);

  const onDragStart = (e: DragStartEvent) => setActiveId(e.active.id as string);

  const onDragEnd = async (e: DragEndEvent) => {
    setActiveId(null);
    const { active, over } = e;
    if (!over) return;
    const app = applications.find((a) => a.id === active.id);
    if (!app) return;
    const newStage = over.id as ApplicationStage;
    if (newStage === (optimistic[app.id] ?? app.stage)) return;

    // optimistic update
    setOptimistic((prev) => ({ ...prev, [app.id]: newStage }));
    try {
      const res = await fetch(`/api/applications/${app.id}/stage`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ stage: newStage }),
      });
      if (!res.ok) throw new Error("failed");
    } catch {
      // revert
      setOptimistic((prev) => {
        const next = { ...prev };
        delete next[app.id];
        return next;
      });
    }
    router.refresh();
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragEnd={onDragEnd}
    >
      <div className="flex gap-3 overflow-x-auto pb-4">
        {STAGES.map((stage) => {
          const items = byStage(stage);
          return (
            <div
              key={stage}
              id={stage}
              className="flex w-64 shrink-0 flex-col gap-2 rounded-xl border bg-muted/30 p-2"
            >
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {STAGE_LABELS[stage]}
                </span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-xs tabular-nums text-muted-foreground">
                  {items.length}
                </span>
              </div>
              <div className="flex flex-col gap-2">
                {items.map((app) => (
                  <KanbanCard key={app.id} app={app} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <DragOverlay>
        {activeApp ? (
          <div className="w-64 cursor-grabbing rounded-xl border border-primary/50 bg-card p-3 shadow-lg">
            <KanbanCardInner app={activeApp} />
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  );
}

function KanbanCard({ app }: { app: ApplicationWithRelations }) {
  return (
    <Link
      href={`/applications/${app.id}`}
      className={cn(
        "block cursor-grab rounded-xl border bg-card p-3 transition-all hover:border-primary/40 hover:shadow-md",
        app.stage === "REJECTED" && "opacity-60"
      )}
    >
      <KanbanCardInner app={app} />
    </Link>
  );
}

function KanbanCardInner({ app }: { app: ApplicationWithRelations }) {
  const next =
    app.timeline.length > 0
      ? app.timeline[0]
      : null;

  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{app.company.name}</div>
          <div className="truncate text-xs text-muted-foreground">{app.role}</div>
        </div>
        {app.matchScore !== null ? (
          <div className="flex items-center gap-1 text-xs text-success">
            <Star className="h-3 w-3 fill-current" />
            {app.matchScore}%
          </div>
        ) : null}
      </div>
      {app.location ? (
        <div className="flex items-center gap-1 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3" />
          {app.location}
        </div>
      ) : null}
      <div className="flex items-center justify-between pt-1">
        <StageBadge stage={app.stage} className="text-[10px]" />
        {next ? (
          <div className="text-[10px] text-muted-foreground">
            Next: {next.title}
          </div>
        ) : null}
      </div>
    </div>
  );
}
