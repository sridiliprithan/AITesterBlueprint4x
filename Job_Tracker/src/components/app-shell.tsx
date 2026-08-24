"use client";

import {
  LayoutDashboard,
  Columns3,
  GraduationCap,
  Users,
  Bell,
  Settings,
  Plus,
  Globe,
  FileText,
} from "lucide-react";
import { cn } from "@/lib/utils";

export type ViewKey =
  | "dashboard"
  | "pipeline"
  | "jobs"
  | "prep"
  | "contacts"
  | "reminders"
  | "resume"
  | "profile";

const NAV: Array<{ key: ViewKey; label: string; icon: React.ComponentType<{ size?: number | string; strokeWidth?: number | string }> }> = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "pipeline", label: "Pipeline", icon: Columns3 },
  { key: "jobs", label: "Live Jobs", icon: Globe },
  { key: "resume", label: "Resume Score", icon: FileText },
  { key: "prep", label: "Prep Hub", icon: GraduationCap },
  { key: "contacts", label: "Contacts", icon: Users },
  { key: "reminders", label: "Reminders", icon: Bell },
  { key: "profile", label: "Skill Profile", icon: Settings },
];

export function AppShell({
  view,
  onNavigate,
  onAdd,
  appCount,
  children,
}: {
  view: ViewKey;
  onNavigate: (v: ViewKey) => void;
  onAdd: () => void;
  appCount: number;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-[var(--bg)] text-[var(--text)]">
      <aside className="flex w-56 shrink-0 flex-col gap-5 border-r border-[var(--border)] bg-[var(--surface)] px-3.5 py-5">
        <div className="flex items-center gap-2.5 px-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-[var(--brand)] to-[#1f8f82] font-[var(--font-display)] text-[13px] font-bold text-[#06110f]">
            TP
          </div>
          <div>
            <div className="font-[var(--font-display)] text-[15px] font-bold tracking-[0.2px]">Job Tracker</div>
            <div className="text-[11px] text-[var(--text-faint)]">QA job pipeline</div>
          </div>
        </div>

        <nav className="flex flex-col gap-0.5">
          {NAV.map((n) => (
            <button
              key={n.key}
              onClick={() => onNavigate(n.key)}
              className={cn(
                "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-[13.5px] transition-colors",
                view === n.key
                  ? "bg-[var(--brand-dim)] font-semibold text-[var(--brand)]"
                  : "text-[var(--text-dim)] hover:bg-[var(--surface-hover)] hover:text-[var(--text)]"
              )}
            >
              <n.icon size={17} strokeWidth={2} />
              <span>{n.label}</span>
            </button>
          ))}
        </nav>

        <button
          onClick={onAdd}
          className="mt-auto flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--brand)] px-3.5 py-2.5 text-[13px] font-semibold text-[#052420] transition hover:brightness-110"
        >
          <Plus size={16} /> Log application
        </button>
        <div className="flex items-center gap-1.5 px-1 text-[11px] text-[var(--text-faint)]">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--brand)]" />
          {appCount} tracked · local run
        </div>
      </aside>

      <main className="min-w-0 flex-1 overflow-y-auto px-10 py-8">{children}</main>
    </div>
  );
}

export function ViewHeader({
  eyebrow,
  title,
  subtitle,
  action,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="mb-1.5 font-mono text-[11px] uppercase tracking-[1.5px] text-[var(--brand)]">{eyebrow}</div>
        <h1 className="m-0 font-[var(--font-display)] text-[26px] font-bold">{title}</h1>
        <p className="m-0 mt-1 text-[13.5px] text-[var(--text-dim)]">{subtitle}</p>
      </div>
      {action}
    </div>
  );
}
