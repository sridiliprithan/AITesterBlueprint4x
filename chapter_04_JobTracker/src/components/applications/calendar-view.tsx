"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ApplicationWithRelations } from "@/lib/repositories/applications";
import { startOfMonth, endOfMonth, eachDayOfInterval, format, isSameMonth, isSameDay, addMonths } from "date-fns";

export function CalendarView({ applications }: { applications: ApplicationWithRelations[] }) {
  const [month, setMonth] = useState(() => startOfMonth(new Date()));

  const days = eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) });
  const byDay = new Map<string, ApplicationWithRelations[]>();
  for (const app of applications) {
    if (!app.appliedAt) continue;
    const key = format(new Date(app.appliedAt), "yyyy-MM-dd");
    const list = byDay.get(key) ?? [];
    list.push(app);
    byDay.set(key, list);
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold">{format(month, "MMMM yyyy")}</h3>
        <div className="flex gap-1">
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setMonth((m) => addMonths(m, -1))} aria-label="Previous month">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="outline" size="icon" className="h-8 w-8" onClick={() => setMonth((m) => addMonths(m, 1))} aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-xl border bg-border text-center">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="bg-muted/50 px-2 py-1.5 text-xs font-medium text-muted-foreground">
            {d}
          </div>
        ))}
        {days.map((day) => {
          const key = format(day, "yyyy-MM-dd");
          const items = byDay.get(key) ?? [];
          const isToday = isSameDay(day, new Date());
          return (
            <div
              key={key}
              className={cn(
                "min-h-20 bg-card p-1.5 text-left align-top",
                !isSameMonth(day, month) && "opacity-40"
              )}
            >
              <div
                className={cn(
                  "mb-1 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs tabular-nums",
                  isToday && "bg-primary font-semibold text-primary-foreground"
                )}
              >
                {format(day, "d")}
              </div>
              <div className="space-y-0.5">
                {items.slice(0, 3).map((app) => (
                  <Link
                    key={app.id}
                    href={`/applications/${app.id}`}
                    className="block truncate rounded bg-primary/10 px-1.5 py-0.5 text-[10px] text-primary hover:bg-primary/20"
                  >
                    {app.company.name}
                  </Link>
                ))}
                {items.length > 3 ? (
                  <div className="px-1 text-[10px] text-muted-foreground">+{items.length - 3} more</div>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
