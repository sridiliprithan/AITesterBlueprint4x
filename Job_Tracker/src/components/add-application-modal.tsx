"use client";

import { useState } from "react";
import { X, Plus } from "lucide-react";
import { STAGES, PRIORITIES, type Application, type PriorityKey, type StageKey } from "@/lib/constants";

export function AddApplicationModal({
  onClose,
  onSave,
}: {
  onClose: () => void;
  onSave: (app: Partial<Application>) => void;
}) {
  const [form, setForm] = useState({
    company: "",
    role: "",
    location: "",
    salary: "",
    jdUrl: "",
    priority: "med" as PriorityKey,
    stage: "backlog" as StageKey,
    appliedDate: "",
    nextActionDate: "",
  });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(4,7,10,0.6)]" onClick={onClose}>
      <div
        className="flex max-h-[88vh] w-[560px] max-w-[92vw] flex-col gap-4 overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h3 className="m-0 font-[var(--font-display)] text-[17px]">Log application</h3>
          <button onClick={onClose} className="rounded-lg border border-[var(--border)] p-1.5 text-[var(--text-dim)] hover:text-[var(--text)]">
            <X size={18} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Company"><input autoFocus value={form.company} onChange={set("company")} placeholder="Acme Corp" /></Field>
          <Field label="Role"><input value={form.role} onChange={set("role")} placeholder="SDET II" /></Field>
          <Field label="Location"><input value={form.location} onChange={set("location")} placeholder="Remote" /></Field>
          <Field label="Salary / range"><input value={form.salary} onChange={set("salary")} placeholder="$—" /></Field>
          <Field label="Job description link"><input value={form.jdUrl} onChange={set("jdUrl")} placeholder="https://…" /></Field>
          <Field label="Stage">
            <select value={form.stage} onChange={set("stage")}>
              {STAGES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
            </select>
          </Field>
          <Field label="Priority">
            <select value={form.priority} onChange={set("priority")}>
              {PRIORITIES.map((p) => <option key={p.key} value={p.key}>{p.label}</option>)}
            </select>
          </Field>
          <Field label="Applied date"><input type="date" value={form.appliedDate} onChange={set("appliedDate")} /></Field>
          <Field label="Next action date"><input type="date" value={form.nextActionDate} onChange={set("nextActionDate")} /></Field>
        </div>

        <div className="flex justify-end gap-2.5">
          <button onClick={onClose} className="rounded-lg border border-[var(--border)] px-3.5 py-2 text-[13px] text-[var(--text-dim)] hover:text-[var(--text)]">
            Cancel
          </button>
          <button
            disabled={!form.company.trim() || !form.role.trim()}
            onClick={() => onSave(form)}
            className="flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3.5 py-2 text-[13px] font-semibold text-[#052420] hover:brightness-110 disabled:opacity-40"
          >
            <Plus size={15} /> Save application
          </button>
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
