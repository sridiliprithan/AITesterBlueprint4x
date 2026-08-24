"use client";

import { useState } from "react";
import { X, Trash2, ExternalLink, Pencil, Sparkles, Link2, Search, Plus } from "lucide-react";
import { STAGES, PRIORITIES, ROUND_TYPES, ROUND_OUTCOMES, ALL_SKILLS, fmtDate, type Application, type Interview } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/dashboard";

export function ApplicationDrawer({
  app,
  onClose,
  onUpdate,
  onDelete,
  onAddNote,
  onAddInterview,
  onUpdateInterview,
  onDeleteInterview,
  userSkills,
}: {
  app: Application;
  onClose: () => void;
  onUpdate: (patch: Partial<Application>) => void;
  onDelete: () => void;
  onAddNote: (text: string) => void;
  onAddInterview: (round: Partial<Interview>) => void;
  onUpdateInterview: (ivId: string, patch: Partial<Interview>) => void;
  onDeleteInterview: (ivId: string) => void;
  userSkills: string[];
}) {
  const [tab, setTab] = useState("details");
  const [noteText, setNoteText] = useState("");
  const [confirmDelete, setConfirmDelete] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[rgba(4,7,10,0.6)]" onClick={onClose}>
      <div
        className="flex h-full w-[460px] max-w-[92vw] flex-col gap-4 overflow-y-auto border-l border-[var(--border)] bg-[var(--surface)] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-2.5">
          <div className="min-w-0">
            <div className="mb-1.5 font-mono text-[11px] text-[var(--brand)]">{app.qaId}</div>
            <input
              className="w-full bg-transparent p-0 font-[var(--font-display)] text-[19px] font-bold text-[var(--text)] outline-none"
              value={app.role}
              placeholder="Role title"
              onChange={(e) => onUpdate({ role: e.target.value })}
            />
            <input
              className="w-full bg-transparent p-0 text-[13px] text-[var(--text-dim)] outline-none"
              value={app.company}
              placeholder="Company"
              onChange={(e) => onUpdate({ company: e.target.value })}
            />
          </div>
          <button onClick={onClose} className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-dim)] hover:text-[var(--text)]">
            <X size={18} />
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[11.5px] text-[var(--text-faint)]">Stage</span>
          <select
            value={app.stage}
            onChange={(e) => onUpdate({ stage: e.target.value as Application["stage"] })}
            className="rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1.5 text-[13px] text-[var(--text)] outline-none"
          >
            {STAGES.map((s) => (
              <option key={s.key} value={s.key}>{s.label}</option>
            ))}
          </select>
          <span className="text-[11.5px] text-[var(--text-faint)]">Priority</span>
          <select
            value={app.priority}
            onChange={(e) => onUpdate({ priority: e.target.value as Application["priority"] })}
            className="rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-2 py-1.5 text-[13px] text-[var(--text)] outline-none"
          >
            {PRIORITIES.map((p) => (
              <option key={p.key} value={p.key}>{p.label}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap gap-1 border-b border-[var(--border)]">
          {["details", "interviews", "notes", "skill match"].map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                "flex items-center gap-1.5 border-b-2 border-transparent px-3 py-2 text-[12.5px] text-[var(--text-faint)]",
                tab === t && "border-[var(--brand)] font-semibold text-[var(--brand)]"
              )}
            >
              {t[0].toUpperCase() + t.slice(1)}
              {t === "interviews" && app.interviews.length > 0 && <span className="rounded-full bg-[var(--surface-2)] px-1.5 text-[10.5px]">{app.interviews.length}</span>}
              {t === "notes" && app.notes.length > 0 && <span className="rounded-full bg-[var(--surface-2)] px-1.5 text-[10.5px]">{app.notes.length}</span>}
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-3.5">
          {tab === "details" && (
            <div className="grid grid-cols-2 gap-3">
              <Field label="Location"><input value={app.location} onChange={(e) => onUpdate({ location: e.target.value })} placeholder="Remote / City" /></Field>
              <Field label="Salary / range"><input value={app.salary} onChange={(e) => onUpdate({ salary: e.target.value })} placeholder="$—" /></Field>
              <Field label="Applied date"><input type="date" value={app.appliedDate} onChange={(e) => onUpdate({ appliedDate: e.target.value })} /></Field>
              <Field label="Next action date"><input type="date" value={app.nextActionDate} onChange={(e) => onUpdate({ nextActionDate: e.target.value })} /></Field>
              <Field label="Job description link"><input value={app.jdUrl} onChange={(e) => onUpdate({ jdUrl: e.target.value })} placeholder="https://…" /></Field>
              <Field label="Resume version used"><input value={app.resumeVersion} onChange={(e) => onUpdate({ resumeVersion: e.target.value })} placeholder="e.g. SDET_v3.pdf" /></Field>
              <div className="col-span-2">
                <span className="mb-1.5 block text-[11.5px] text-[var(--text-faint)]">Job description text (used for skill match)</span>
                <textarea
                  rows={5}
                  value={app.jdText}
                  onChange={(e) => onUpdate({ jdText: e.target.value })}
                  placeholder="Paste the JD here to run a skill-gap check…"
                  className="w-full resize-y rounded-md border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-[13px] text-[var(--text)] outline-none focus:border-[var(--brand)]"
                />
              </div>
              {app.jdUrl && (
                <a className="col-span-2 inline-flex items-center gap-1.5 text-[12.5px] text-[var(--run)]" href={app.jdUrl} target="_blank" rel="noreferrer">
                  <ExternalLink size={13} /> Open job posting
                </a>
              )}
              {!confirmDelete ? (
                <button className="col-span-2 flex w-fit items-center gap-1.5 self-start rounded-lg bg-transparent px-3 py-2 text-[12.5px] text-[var(--fail)] hover:bg-[var(--fail-dim)]" onClick={() => setConfirmDelete(true)}>
                  <Trash2 size={14} /> Delete application
                </button>
              ) : (
                <div className="col-span-2 flex items-center gap-2.5 text-[12.5px] text-[var(--text-dim)]">
                  <span>Delete this application permanently?</span>
                  <button onClick={onDelete} className="rounded-lg bg-[var(--fail)] px-3 py-1.5 text-[12.5px] font-semibold text-[#2b0705]">Delete</button>
                  <button onClick={() => setConfirmDelete(false)} className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-[12.5px]">Cancel</button>
                </div>
              )}
            </div>
          )}

          {tab === "interviews" && (
            <InterviewTab
              interviews={app.interviews}
              onAdd={onAddInterview}
              onUpdate={onUpdateInterview}
              onDelete={onDeleteInterview}
            />
          )}

          {tab === "notes" && (
            <div>
              <div className="flex items-start gap-2">
                <textarea
                  rows={2}
                  value={noteText}
                  onChange={(e) => setNoteText(e.target.value)}
                  placeholder="Log a call, feedback, or reminder…"
                  className="flex-1 resize-y rounded-md border border-[var(--border)] bg-[var(--surface-2)] p-2.5 text-[13px] text-[var(--text)] outline-none focus:border-[var(--brand)]"
                />
                <button
                  onClick={() => {
                    if (noteText.trim()) {
                      onAddNote(noteText.trim());
                      setNoteText("");
                    }
                  }}
                  className="rounded-lg bg-[var(--brand)] px-3.5 py-2 text-[13px] font-semibold text-[#052420] hover:brightness-110"
                >
                  Add
                </button>
              </div>
              {app.notes.length === 0 ? (
                <EmptyState icon={Pencil} title="No notes yet" body="Track calls, feedback, and reminders here." compact />
              ) : (
                <ul className="mt-3 flex list-none flex-col gap-2.5 p-0">
                  {app.notes.map((n) => (
                    <li key={n.id} className="flex gap-2.5 rounded-lg bg-[var(--surface-2)] p-2.5 text-[12.5px]">
                      <span className="shrink-0 font-mono text-[var(--text-faint)]">{fmtDate(n.date)}</span>
                      <span>{n.text}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          {tab === "skill match" && <SkillMatch jdText={app.jdText} userSkills={userSkills} />}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-[11.5px] text-[var(--text-faint)]">{label}</span>
      {children}
    </div>
  );
}

function inputCls() {
  return "w-full rounded-md border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-2 text-[13px] text-[var(--text)] outline-none focus:border-[var(--brand)]";
}

function InterviewTab({
  interviews,
  onAdd,
  onUpdate,
  onDelete,
}: {
  interviews: Interview[];
  onAdd: (round: Partial<Interview>) => void;
  onUpdate: (ivId: string, patch: Partial<Interview>) => void;
  onDelete: (ivId: string) => void;
}) {
  const [type, setType] = useState(ROUND_TYPES[0]);
  const [date, setDate] = useState("");
  const [interviewer, setInterviewer] = useState("");

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <select value={type} onChange={(e) => setType(e.target.value)} className={inputCls() + " min-w-[140px] flex-1"}>
          {ROUND_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
        </select>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputCls() + " w-auto"} />
        <input placeholder="Interviewer (optional)" value={interviewer} onChange={(e) => setInterviewer(e.target.value)} className={inputCls() + " min-w-[120px] flex-1"} />
        <button
          onClick={() => {
            onAdd({ type, date, interviewer, outcome: "Scheduled", notes: "" });
            setDate("");
            setInterviewer("");
          }}
          className="flex items-center gap-1 rounded-lg bg-[var(--brand)] px-3 py-2 text-[13px] font-semibold text-[#052420] hover:brightness-110"
        >
          <Plus size={14} /> Add round
        </button>
      </div>

      {interviews.length === 0 ? (
        <EmptyState icon={Sparkles} title="No rounds logged" body="Add each interview round as it's scheduled to track progress." compact />
      ) : (
        <ul className="mt-3 flex list-none flex-col gap-2.5 p-0">
          {[...interviews].sort((a, b) => (a.date > b.date ? 1 : -1)).map((iv) => (
            <li key={iv.id} className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] p-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[12.5px] font-semibold">{iv.type}</span>
                <button onClick={() => onDelete(iv.id)} className="text-[var(--text-dim)] hover:text-[var(--fail)]"><Trash2 size={13} /></button>
              </div>
              <div className="my-1.5 flex items-center gap-2 text-[11.5px] text-[var(--text-dim)]">
                <span className="font-mono">{fmtDate(iv.date)}</span>
                {iv.interviewer && <span>· {iv.interviewer}</span>}
                <select value={iv.outcome} onChange={(e) => onUpdate(iv.id, { outcome: e.target.value })} className="ml-auto w-auto rounded border border-[var(--border)] bg-[var(--surface-2)] px-1.5 py-0.5 text-[11.5px]">
                  {ROUND_OUTCOMES.map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
              </div>
              <textarea
                rows={2}
                placeholder="Feedback / talking points…"
                value={iv.notes}
                onChange={(e) => onUpdate(iv.id, { notes: e.target.value })}
                className={inputCls() + " mt-1"}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function SkillMatch({ jdText, userSkills }: { jdText: string; userSkills: string[] }) {
  const text = (jdText || "").toLowerCase();
  if (!text.trim()) {
    return <EmptyState icon={Link2} title="No job description yet" body="Paste the JD text in the Details tab to run a skill-gap check." compact />;
  }
  const mentioned = ALL_SKILLS.filter((s) => text.includes(s.toLowerCase()));
  const matched = mentioned.filter((s) => userSkills.includes(s));
  const gaps = mentioned.filter((s) => !userSkills.includes(s));

  if (mentioned.length === 0) {
    return <EmptyState icon={Search} title="No known skills detected" body="The JD doesn't mention terms from the skill dictionary. Try pasting the full requirements section." compact />;
  }
  return (
    <div className="flex flex-col">
      <div className="mb-3.5">
        <div className="font-mono text-[26px] font-bold text-[var(--brand)]">{matched.length}/{mentioned.length}</div>
        <div className="text-[12px] text-[var(--text-dim)]">skills mentioned in this JD that you already have</div>
      </div>
      {gaps.length > 0 && (
        <>
          <div className="mb-1.5 text-[11.5px] uppercase tracking-[0.4px] text-[var(--text-faint)]">Gaps to close before applying / interviewing</div>
          <div className="mb-3.5 flex flex-wrap gap-1.5">
            {gaps.map((s) => (
              <span key={s} className="rounded-full border border-[var(--fail)] bg-[var(--fail-dim)] px-2.5 py-1 text-[12px] text-[var(--fail)]">{s}</span>
            ))}
          </div>
        </>
      )}
      {matched.length > 0 && (
        <>
          <div className="mb-1.5 text-[11.5px] uppercase tracking-[0.4px] text-[var(--text-faint)]">Already covered</div>
          <div className="flex flex-wrap gap-1.5">
            {matched.map((s) => (
              <span key={s} className="rounded-full border border-[var(--pass)] bg-[var(--pass-dim)] px-2.5 py-1 text-[12px] text-[var(--pass)]">{s}</span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
