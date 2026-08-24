"use client";

import { useMemo } from "react";
import { AlertTriangle, CheckCircle2, Bell, ChevronRight } from "lucide-react";
import { ViewHeader } from "@/components/app-shell";
import { EmptyState } from "@/components/dashboard";
import { fmtDate, type Application } from "@/lib/constants";

function buildReminders(applications: Application[]) {
  const items: Array<{ key: string; appId: string; title: string; date: string; days: number | null; overdue: boolean }> = [];
  applications.forEach((a) => {
    if (a.nextActionDate && a.stage !== "offer" && a.stage !== "rejected") {
      const days = daysFromToday(a.nextActionDate);
      items.push({
        key: a.id + "-next",
        appId: a.id,
        title: "Follow up — " + (a.role || "role") + " @ " + (a.company || "company"),
        date: a.nextActionDate,
        days,
        overdue: (days ?? 0) < 0,
      });
    }
    a.interviews.forEach((iv) => {
      if (iv.date && iv.outcome === "Scheduled") {
        const days = daysFromToday(iv.date);
        items.push({
          key: iv.id,
          appId: a.id,
          title: iv.type + " — " + (a.company || "company"),
          date: iv.date,
          days,
          overdue: (days ?? 0) < 0,
        });
      }
    });
  });
  return items.sort((x, y) => (x.date > y.date ? 1 : -1));
}

function daysFromToday(d: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const dt = new Date(d + "T00:00:00");
  return Math.round((dt.getTime() - today.getTime()) / 86400000);
}

export function Reminders({ applications, onOpen }: { applications: Application[]; onOpen: (id: string) => void }) {
  const items = useMemo(() => buildReminders(applications), [applications]);
  const overdue = items.filter((i) => i.overdue);
  const upcoming = items.filter((i) => !i.overdue);

  return (
    <div className="view flex max-w-[1180px] flex-col gap-5">
      <ViewHeader eyebrow="Stay on top of it" title="Reminders" subtitle="Every follow-up and interview date, in one place." />
      {items.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <EmptyState icon={Bell} title="Nothing scheduled" body="Set a next-action date on an application, or log an interview round, to see it here." />
        </div>
      ) : (
        <>
          {overdue.length > 0 && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
              <h3 className="mb-3.5 m-0 flex items-center gap-1.5 font-[var(--font-display)] text-[15px]">
                <AlertTriangle size={15} color="var(--fail)" /> Overdue
              </h3>
              <ul className="flex list-none flex-col gap-2 p-0">
                {overdue.map((r) => <ReminderRow key={r.key} r={r} onOpen={onOpen} />)}
              </ul>
            </div>
          )}
          <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
            <h3 className="mb-3.5 m-0 font-[var(--font-display)] text-[15px]">Upcoming</h3>
            {upcoming.length === 0 ? (
              <EmptyState icon={CheckCircle2} title="All clear" body="No upcoming items — nice." compact />
            ) : (
              <ul className="flex list-none flex-col gap-2 p-0">
                {upcoming.map((r) => <ReminderRow key={r.key} r={r} onOpen={onOpen} />)}
              </ul>
            )}
          </div>
        </>
      )}
    </div>
  );
}

function ReminderRow({
  r,
  onOpen,
}: {
  r: { key: string; appId: string; title: string; date: string; days: number | null; overdue: boolean };
  onOpen: (id: string) => void;
}) {
  return (
    <li onClick={() => onOpen(r.appId)} className="flex cursor-pointer items-center gap-3 rounded-lg p-2.5 hover:bg-[var(--surface-hover)]">
      <span className={"whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[10.5px] " + (r.overdue ? "bg-[var(--fail-dim)] text-[var(--fail)]" : "bg-[var(--run-dim)] text-[var(--run)]")}>
        {r.overdue ? Math.abs(r.days ?? 0) + "d overdue" : r.days === 0 ? "Today" : "In " + r.days + "d"}
      </span>
      <div className="flex-1">
        <div className="text-[13px]">{r.title}</div>
        <div className="font-mono text-[11px] text-[var(--text-faint)]">{fmtDate(r.date)}</div>
      </div>
      <ChevronRight size={14} />
    </li>
  );
}
