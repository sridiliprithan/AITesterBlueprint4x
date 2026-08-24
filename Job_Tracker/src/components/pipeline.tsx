"use client";

import { useState } from "react";
import { Search, Filter, Plus, Building2, MapPin, Sparkles } from "lucide-react";
import { ViewHeader } from "@/components/app-shell";
import { STAGES, PRIORITIES, type Application, type StageKey } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Pipeline({
  applications,
  onOpen,
  onMove,
  onAdd,
}: {
  applications: Application[];
  onOpen: (id: string) => void;
  onMove: (id: string, stage: StageKey) => void;
  onAdd: () => void;
}) {
  const [query, setQuery] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<string>("all");
  const [dragOverStage, setDragOverStage] = useState<StageKey | null>(null);

  const filtered = applications.filter((a) => {
    const matchesQuery =
      !query ||
      a.company.toLowerCase().includes(query.toLowerCase()) ||
      a.role.toLowerCase().includes(query.toLowerCase());
    const matchesPriority = priorityFilter === "all" || a.priority === priorityFilter;
    return matchesQuery && matchesPriority;
  });

  return (
    <div className="view flex max-w-[1180px] flex-col gap-5">
      <ViewHeader
        eyebrow="Pipeline"
        title="Application board"
        subtitle="Drag a card to move it through the pipeline."
        action={
          <button onClick={onAdd} className="flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3.5 py-2 text-[13px] font-semibold text-[#052420] hover:brightness-110">
            <Plus size={16} /> Log application
          </button>
        }
      />

      {/* Toolbar with filters (ported) */}
      <div className="flex flex-wrap items-center justify-between gap-3.5">
        <div className="flex min-w-[220px] items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-[var(--text-faint)]">
          <Search size={15} />
          <input
            placeholder="Search company or role…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full bg-transparent text-[13px] text-[var(--text)] outline-none placeholder:text-[var(--text-faint)]"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="mr-1 flex items-center gap-1 text-[11.5px] text-[var(--text-faint)]">
            <Filter size={13} /> Priority
          </span>
          {["all", "high", "med", "low"].map((p) => (
            <button
              key={p}
              onClick={() => setPriorityFilter(p)}
              className={cn(
                "rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] text-[var(--text-dim)]",
                priorityFilter === p && "border-[var(--brand)] bg-[var(--brand-dim)] text-[var(--brand)]"
              )}
            >
              {p === "all" ? "All" : PRIORITIES.find((x) => x.key === p)?.label}
            </button>
          ))}
        </div>
      </div>

      {/* Board */}
      <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-6">
        {STAGES.map((stage) => {
          const cards = filtered.filter((a) => a.stage === stage.key);
          return (
            <div
              key={stage.key}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOverStage(stage.key);
              }}
              onDragLeave={() => setDragOverStage((cur) => (cur === stage.key ? null : cur))}
              onDrop={(e) => {
                e.preventDefault();
                const id = e.dataTransfer.getData("text/plain");
                if (id) onMove(id, stage.key);
                setDragOverStage(null);
              }}
              className={cn(
                "flex min-h-[200px] flex-col rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2.5 transition-colors",
                dragOverStage === stage.key && "border-[var(--border-strong)] bg-[var(--surface-hover)]"
              )}
            >
              <div className="mb-2 flex items-center gap-1.5 border-b border-[var(--border)] px-1.5 pb-2.5">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: stage.dot }} />
                <span className="flex-1 text-[12.5px] font-semibold">{stage.label}</span>
                <span className="font-mono text-[11px] text-[var(--text-faint)]">{cards.length}</span>
              </div>
              <div className="flex min-h-[60px] flex-col gap-2">
                {cards.length === 0 && (
                  <div className="rounded-lg border border-dashed border-[var(--border)] p-4 text-center text-[11px] text-[var(--text-faint)]">
                    Drop here
                  </div>
                )}
                {cards.map((a) => (
                  <div
                    key={a.id}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", a.id)}
                    onClick={() => onOpen(a.id)}
                    className="flex cursor-grab flex-col gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-2.5 transition hover:border-[var(--border-strong)]"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10.5px] text-[var(--text-faint)]">{a.qaId}</span>
                      <span className="h-1.5 w-1.5 rounded-full" style={{ background: PRIORITIES.find((p) => p.key === a.priority)?.color }} />
                    </div>
                    <div className="text-[13px] font-semibold">{a.role || "Untitled role"}</div>
                    <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-dim)]">
                      <Building2 size={12} /> {a.company || "Unknown company"}
                    </div>
                    {a.location && (
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-faint)]">
                        <MapPin size={11} /> {a.location}
                      </div>
                    )}
                    {a.interviews.length > 0 && (
                      <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-faint)]">
                        <Sparkles size={11} /> {a.interviews.length} round{a.interviews.length > 1 ? "s" : ""} logged
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
