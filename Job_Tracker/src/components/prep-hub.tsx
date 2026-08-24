"use client";

import { useState } from "react";
import { CheckCircle2, Circle, Star, Link2 } from "lucide-react";
import { ViewHeader } from "@/components/app-shell";
import { EmptyState } from "@/components/dashboard";
import { QUESTION_BANK, QUESTION_CATEGORIES, CHECKLISTS, ROUND_TYPES, ALL_SKILLS, type Application } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function PrepHub({
  questionProgress,
  setQuestionProgress,
  checklistProgress,
  toggleChecklistItem,
  userSkills,
  applications,
}: {
  questionProgress: Record<string, { practiced?: boolean; confidence?: number }>;
  setQuestionProgress: (id: string, patch: { practiced?: boolean; confidence?: number }) => void;
  checklistProgress: Record<string, boolean>;
  toggleChecklistItem: (key: string) => void;
  userSkills: string[];
  applications: Application[];
}) {
  const [tab, setTab] = useState("questions");
  return (
    <div className="view flex max-w-[1180px] flex-col gap-5">
      <ViewHeader eyebrow="Prep hub" title="Interview readiness" subtitle="QA-specific practice, checklists, and gap checks." />
      <div className="flex flex-wrap gap-1 border-b border-[var(--border)]">
        {["questions", "checklists", "skill gaps"].map((t) => (
          <button
            key={t}
            onClick={() => setTab(t)}
            className={cn(
              "border-b-2 border-transparent px-3 py-2 text-[12.5px] text-[var(--text-faint)]",
              tab === t && "border-[var(--brand)] font-semibold text-[var(--brand)]"
            )}
          >
            {t[0].toUpperCase() + t.slice(1)}
          </button>
        ))}
      </div>
      {tab === "questions" && <QuestionBank questionProgress={questionProgress} setQuestionProgress={setQuestionProgress} />}
      {tab === "checklists" && <ChecklistPanel checklistProgress={checklistProgress} toggleChecklistItem={toggleChecklistItem} />}
      {tab === "skill gaps" && <SkillGapOverview userSkills={userSkills} applications={applications} />}
    </div>
  );
}

function QuestionBank({
  questionProgress,
  setQuestionProgress,
}: {
  questionProgress: Record<string, { practiced?: boolean; confidence?: number }>;
  setQuestionProgress: (id: string, patch: { practiced?: boolean; confidence?: number }) => void;
}) {
  const [cat, setCat] = useState("all");
  const [onlyUnpracticed, setOnlyUnpracticed] = useState(false);

  const filtered = QUESTION_BANK.filter((q) => {
    if (cat !== "all" && q.cat !== cat) return false;
    if (onlyUnpracticed && questionProgress[q.id]?.practiced) return false;
    return true;
  });
  const practicedCount = QUESTION_BANK.filter((q) => questionProgress[q.id]?.practiced).length;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="mb-3.5 flex items-center justify-between">
        <h3 className="m-0 font-[var(--font-display)] text-[15px]">Question bank</h3>
        <span className="font-mono text-[11.5px] text-[var(--text-faint)]">{practicedCount}/{QUESTION_BANK.length} practiced</span>
      </div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setCat("all")} className={cn("rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] text-[var(--text-dim)]", cat === "all" && "border-[var(--brand)] bg-[var(--brand-dim)] text-[var(--brand)]")}>All</button>
          {QUESTION_CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCat(c)} className={cn("rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] text-[var(--text-dim)]", cat === c && "border-[var(--brand)] bg-[var(--brand-dim)] text-[var(--brand)]")}>{c}</button>
          ))}
        </div>
        <label className="flex items-center gap-1.5 text-[12px] text-[var(--text-dim)]">
          <input type="checkbox" checked={onlyUnpracticed} onChange={(e) => setOnlyUnpracticed(e.target.checked)} />
          Unpracticed only
        </label>
      </div>
      <ul className="mt-3.5 flex list-none flex-col gap-2 p-0">
        {filtered.map((q) => {
          const prog = questionProgress[q.id] || {};
          return (
            <li key={q.id} className="flex items-start gap-2.5 rounded-lg bg-[var(--surface-2)] p-2.5">
              <button onClick={() => setQuestionProgress(q.id, { practiced: !prog.practiced })} title="Mark practiced" className="cursor-pointer bg-transparent p-0.5">
                {prog.practiced ? <CheckCircle2 size={18} color="var(--pass)" /> : <Circle size={18} color="var(--text-faint)" />}
              </button>
              <div className="flex-1">
                <div className="mb-0.5 text-[10.5px] uppercase tracking-[0.4px] text-[var(--brand)]">{q.cat}</div>
                <div className="text-[13px]">{q.q}</div>
              </div>
              <div className="flex gap-0.5">
                {[1, 2, 3].map((n) => (
                  <button key={n} onClick={() => setQuestionProgress(q.id, { confidence: prog.confidence === n ? 0 : n })} className="cursor-pointer bg-transparent p-0.5">
                    <Star size={14} fill={(prog.confidence || 0) >= n ? "var(--warn)" : "none"} color="var(--warn)" />
                  </button>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ChecklistPanel({
  checklistProgress,
  toggleChecklistItem,
}: {
  checklistProgress: Record<string, boolean>;
  toggleChecklistItem: (key: string) => void;
}) {
  const [roundType, setRoundType] = useState(ROUND_TYPES[0]);
  const items = CHECKLISTS[roundType];
  const doneCount = items.filter((item) => checklistProgress[roundType + "::" + item]).length;

  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <div className="mb-3.5 flex items-center justify-between">
        <h3 className="m-0 font-[var(--font-display)] text-[15px]">Prep checklist</h3>
        <span className="font-mono text-[11.5px] text-[var(--text-faint)]">{doneCount}/{items.length} done</span>
      </div>
      <div className="mb-3.5 flex flex-wrap gap-1.5">
        {ROUND_TYPES.map((t) => (
          <button key={t} onClick={() => setRoundType(t)} className={cn("rounded-full border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] text-[var(--text-dim)]", roundType === t && "border-[var(--brand)] bg-[var(--brand-dim)] text-[var(--brand)]")}>{t}</button>
        ))}
      </div>
      <ul className="mt-0 flex list-none flex-col gap-2 p-0">
        {items.map((item) => {
          const key = roundType + "::" + item;
          const done = !!checklistProgress[key];
          return (
            <li key={key} onClick={() => toggleChecklistItem(key)} className={cn("flex cursor-pointer items-center gap-2.5 rounded-lg bg-[var(--surface-2)] p-2.5 text-[13px]", done && "text-[var(--text-faint)] line-through")}>
              {done ? <CheckCircle2 size={17} color="var(--pass)" /> : <Circle size={17} color="var(--text-faint)" />}
              <span>{item}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function SkillGapOverview({ userSkills, applications }: { userSkills: string[]; applications: Application[] }) {
  const withJd = applications.filter((a) => a.jdText && a.jdText.trim());
  if (withJd.length === 0) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <EmptyState icon={Link2} title="No job descriptions saved yet" body="Paste a JD into an application's Details tab, then check its Skill Match tab — or add skills to your profile first." />
      </div>
    );
  }
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
      <h3 className="mb-3.5 m-0 font-[var(--font-display)] text-[15px]">Skill gaps across active applications</h3>
      <ul className="flex list-none flex-col gap-3.5 p-0">
        {withJd.map((a) => {
          const text = a.jdText.toLowerCase();
          const mentioned = ALL_SKILLS.filter((s) => text.includes(s.toLowerCase()));
          const gaps = mentioned.filter((s) => !userSkills.includes(s));
          return (
            <li key={a.id}>
              <div className="mb-1.5 flex gap-2 text-[13px]">
                <span className="font-mono text-[var(--brand)]">{a.qaId}</span>
                <span>{a.role} · {a.company}</span>
              </div>
              {gaps.length === 0 ? (
                <span className="rounded-full border border-[var(--pass)] bg-[var(--pass-dim)] px-2.5 py-1 text-[12px] text-[var(--pass)]">No gaps detected</span>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {gaps.map((s) => <span key={s} className="rounded-full border border-[var(--fail)] bg-[var(--fail-dim)] px-2.5 py-1 text-[12px] text-[var(--fail)]">{s}</span>)}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
