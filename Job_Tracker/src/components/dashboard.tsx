"use client";

import { useMemo, useState, useEffect } from "react";
import { Building2, TrendingUp, Sparkles, BadgeCheck, Bell, ChevronRight, Columns3, Plus } from "lucide-react";
import { ViewHeader } from "@/components/app-shell";
import { STAGES, stageMeta, fmtDate, type Application, type StageKey } from "@/lib/constants";
import { getQuote, getRandomQuote } from "@/lib/quotes";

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

export function Dashboard({
  applications,
  onOpen,
  onAdd,
}: {
  applications: Application[];
  onOpen: (id: string) => void;
  onAdd: () => void;
}) {
  const active = applications.filter((a) => a.stage !== "backlog");
  const totalApplied = active.length;

  const counts = useMemo(() => {
    const c: Record<StageKey, number> = { backlog: 0, applied: 0, screening: 0, interview: 0, offer: 0, rejected: 0 };
    applications.forEach((a) => (c[a.stage as StageKey] = (c[a.stage as StageKey] ?? 0) + 1));
    return c;
  }, [applications]);

  const beyondApplied = counts.screening + counts.interview + counts.offer + counts.rejected;
  const reachedInterview = counts.interview + counts.offer;
  const responseRate = totalApplied ? Math.round((beyondApplied / totalApplied) * 100) : 0;
  const interviewRate = totalApplied ? Math.round((reachedInterview / totalApplied) * 100) : 0;
  const offerRate = totalApplied ? Math.round((counts.offer / totalApplied) * 100) : 0;

  const funnelStages: StageKey[] = ["applied", "screening", "interview", "offer"];
  const funnelMax = Math.max(1, ...funnelStages.map((s) => counts[s]));

  const quote = useMemo(() => getQuote("dashboard"), []);
  const [randomizedQuote, setRandomizedQuote] = useState<string | null>(null);
  useEffect(() => {
    // Switch to a fresh random quote after hydration so SSR stays stable.
    setRandomizedQuote(getRandomQuote("dashboard"));
  }, []);
  const shownQuote = randomizedQuote ?? quote;
  const upcoming = useMemo(() => buildReminders(applications).slice(0, 5), [applications]);

  return (
    <div className="view flex max-w-[1180px] flex-col gap-5">
      <ViewHeader
        eyebrow="Run summary"
        title="Dashboard"
        subtitle="Where your search stands right now."
        action={
          <button onClick={onAdd} className="btn-primary flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3.5 py-2 text-[13px] font-semibold text-[#052420] hover:brightness-110">
            <Plus size={16} /> Log application
          </button>
        }
      />

      {/* Motivational quote banner */}
      <div className="rounded-xl border border-[var(--brand-dim)] bg-gradient-to-r from-[var(--brand-dim)] to-transparent px-5 py-4">
        <div className="font-mono text-[10px] uppercase tracking-[1.5px] text-[var(--brand)]">Daily motivation</div>
        <p className="m-0 mt-1.5 text-[15px] italic leading-relaxed text-[var(--text)]">&ldquo;{shownQuote}&rdquo;</p>
      </div>

      {/* Run strip */}
      <div className="flex h-[52px] overflow-hidden rounded-lg border border-[var(--border)]">
        {STAGES.filter((s) => s.key !== "backlog").map((s) => {
          const c = counts[s.key as StageKey];
          return (
            <div
              key={s.key}
              className="flex min-w-[70px] flex-col justify-center gap-0.5 border-r border-[var(--border)] bg-[var(--surface-2)] px-3 py-1.5 last:border-r-0"
              style={{ flexGrow: c || 0.001 }}
              title={s.label + ": " + c}
            >
              <span className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-[0.5px] text-[var(--text-dim)]">
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.dot }} />
                {s.label}
              </span>
              <span className="font-mono text-[15px] font-semibold">{c}</span>
            </div>
          );
        })}
        {totalApplied === 0 && (
          <div className="flex-1 p-4 text-[13px] text-[var(--text-faint)]">No applications logged yet — the pipeline is idle.</div>
        )}
      </div>

      {/* Stat grid */}
      <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
        <StatCard label="Total applied" value={totalApplied} icon={Building2} />
        <StatCard label="Response rate" value={responseRate + "%"} icon={TrendingUp} tone="run" />
        <StatCard label="Interview rate" value={interviewRate + "%"} icon={Sparkles} tone="warn" />
        <StatCard label="Offer rate" value={offerRate + "%"} icon={BadgeCheck} tone="pass" />
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.3fr_1fr]">
        {/* Funnel */}
        <div className="panel rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="panel-head mb-3.5 flex items-center justify-between">
            <h3 className="m-0 font-[var(--font-display)] text-[15px]">Pipeline funnel</h3>
            <span className="text-[11.5px] text-[var(--text-faint)]">applied → screening → interview → offer</span>
          </div>
          {totalApplied === 0 ? (
            <EmptyState icon={Columns3} title="No data to chart yet" body="Log your first application to see the funnel take shape." />
          ) : (
            <div className="flex flex-col gap-3">
              {funnelStages.map((key) => {
                const meta = stageMeta(key);
                const c = counts[key];
                const width = Math.max(6, Math.round((c / funnelMax) * 100));
                return (
                  <div key={key} className="grid grid-cols-[90px_1fr_30px] items-center gap-2.5">
                    <span className="text-[12.5px] text-[var(--text-dim)]">{meta.label}</span>
                    <div className="h-2.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
                      <div className="h-full rounded-full" style={{ width: width + "%", background: meta.dot }} />
                    </div>
                    <span className="text-right font-mono text-[13px]">{c}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Upcoming */}
        <div className="panel rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="panel-head mb-3.5 flex items-center justify-between">
            <h3 className="m-0 font-[var(--font-display)] text-[15px]">Upcoming &amp; overdue</h3>
            <span className="text-[11.5px] text-[var(--text-faint)]">next actions</span>
          </div>
          {upcoming.length === 0 ? (
            <EmptyState icon={Bell} title="Nothing due" body="Follow-ups and interview dates will surface here." compact />
          ) : (
            <ul className="flex list-none flex-col gap-2 p-0">
              {upcoming.map((r) => (
                <li key={r.key} onClick={() => onOpen(r.appId)} className="flex cursor-pointer items-center gap-2.5 rounded-lg p-2 hover:bg-[var(--surface-hover)]">
                  <span className={"whitespace-nowrap rounded-full px-2 py-0.5 font-mono text-[10.5px] " + (r.overdue ? "bg-[var(--fail-dim)] text-[var(--fail)]" : "bg-[var(--run-dim)] text-[var(--run)]")}>
                    {r.overdue ? "Overdue" : r.days === 0 ? "Today" : "In " + r.days + "d"}
                  </span>
                  <div className="flex-1">
                    <div className="text-[13px]">{r.title}</div>
                    <div className="font-mono text-[11px] text-[var(--text-faint)]">{fmtDate(r.date)}</div>
                  </div>
                  <ChevronRight size={14} />
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: number | string;
  icon: React.ComponentType<{ size?: number }>;
  tone?: "run" | "warn" | "pass";
}) {
  const toneClass = tone === "run" ? "text-[var(--run)]" : tone === "warn" ? "text-[var(--warn)]" : tone === "pass" ? "text-[var(--pass)]" : "text-[var(--text-faint)]";
  return (
    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4">
      <div className={"mb-2.5 " + toneClass}><Icon size={16} /></div>
      <div className="font-mono text-[22px] font-semibold">{value}</div>
      <div className="mt-0.5 text-[12px] text-[var(--text-dim)]">{label}</div>
    </div>
  );
}

export function EmptyState({
  icon: Icon,
  title,
  body,
  compact,
}: {
  icon: React.ComponentType<{ size?: number; color?: string }>;
  title: string;
  body: string;
  compact?: boolean;
}) {
  return (
    <div className={"flex flex-col items-center gap-1.5 py-10 text-center text-[var(--text-dim)] " + (compact ? "py-6" : "py-10")}>
      <Icon size={compact ? 20 : 26} color="var(--text-faint)" />
      <div className="mt-1 text-[13.5px] font-semibold text-[var(--text)]">{title}</div>
      <div className="max-w-[280px] text-[12px] text-[var(--text-faint)]">{body}</div>
    </div>
  );
}
