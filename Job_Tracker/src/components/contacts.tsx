"use client";

import { useState } from "react";
import { Plus, Users, Mail, Phone, Clock, Trash2 } from "lucide-react";
import { ViewHeader } from "@/components/app-shell";
import { EmptyState } from "@/components/dashboard";
import { fmtDate, type Application, type Contact } from "@/lib/constants";

export function Contacts({
  contacts,
  applications,
  addContact,
  deleteContact,
}: {
  contacts: Contact[];
  applications: Application[];
  addContact: (c: Partial<Contact>) => void;
  deleteContact: (id: string) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState<Partial<Contact>>({ name: "", role: "", company: "", email: "", phone: "", appId: "", lastContact: "", notes: "" });
  const set = (k: keyof Contact) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <div className="view flex max-w-[1180px] flex-col gap-5">
      <ViewHeader
        eyebrow="Network"
        title="Contacts"
        subtitle="Recruiters and interviewers tied to your applications."
        action={
          <button onClick={() => setShowForm((v) => !v)} className="flex items-center gap-1.5 rounded-lg bg-[var(--brand)] px-3.5 py-2 text-[13px] font-semibold text-[#052420] hover:brightness-110">
            <Plus size={16} /> Add contact
          </button>
        }
      />

      {showForm && (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Name"><input value={form.name} onChange={set("name")} placeholder="Jordan Lee" /></Field>
            <Field label="Role"><input value={form.role} onChange={set("role")} placeholder="Technical Recruiter" /></Field>
            <Field label="Company"><input value={form.company} onChange={set("company")} placeholder="Acme Corp" /></Field>
            <Field label="Email"><input value={form.email} onChange={set("email")} placeholder="jordan@acme.com" /></Field>
            <Field label="Phone"><input value={form.phone} onChange={set("phone")} placeholder="Optional" /></Field>
            <Field label="Last contact"><input type="date" value={form.lastContact} onChange={set("lastContact")} /></Field>
            <Field label="Linked application">
              <select value={form.appId} onChange={set("appId")}>
                <option value="">None</option>
                {applications.map((a) => <option key={a.id} value={a.id}>{a.qaId} · {a.company}</option>)}
              </select>
            </Field>
          </div>
          <div className="mt-4 flex justify-end gap-2.5">
            <button onClick={() => setShowForm(false)} className="rounded-lg border border-[var(--border)] px-3.5 py-2 text-[13px] text-[var(--text-dim)] hover:text-[var(--text)]">Cancel</button>
            <button
              disabled={!form.name?.trim()}
              onClick={() => {
                addContact(form);
                setForm({ name: "", role: "", company: "", email: "", phone: "", appId: "", lastContact: "", notes: "" });
                setShowForm(false);
              }}
              className="rounded-lg bg-[var(--brand)] px-3.5 py-2 text-[13px] font-semibold text-[#052420] hover:brightness-110 disabled:opacity-40"
            >
              Save contact
            </button>
          </div>
        </div>
      )}

      {contacts.length === 0 ? (
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
          <EmptyState icon={Users} title="No contacts yet" body="Add recruiters or interviewers so follow-ups never slip." />
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(240px,1fr))] gap-3">
          {contacts.map((c) => {
            const linked = applications.find((a) => a.id === c.appId);
            return (
              <div key={c.id} className="flex flex-col gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-dim)] text-[13px] font-bold text-[var(--brand)]">
                    {c.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-[13.5px] font-semibold">{c.name}</div>
                    <div className="text-[11.5px] text-[var(--text-faint)]">{c.role}{c.company ? " · " + c.company : ""}</div>
                  </div>
                  <button onClick={() => deleteContact(c.id)} className="text-[var(--text-dim)] hover:text-[var(--fail)]"><Trash2 size={13} /></button>
                </div>
                {c.email && <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-dim)]"><Mail size={12} /> {c.email}</div>}
                {c.phone && <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-dim)]"><Phone size={12} /> {c.phone}</div>}
                {c.lastContact && <div className="flex items-center gap-1.5 text-[12px] text-[var(--text-dim)]"><Clock size={12} /> Last contact {fmtDate(c.lastContact)}</div>}
                {linked && <div className="mt-0.5 font-mono text-[11px] text-[var(--brand)]">{linked.qaId}</div>}
              </div>
            );
          })}
        </div>
      )}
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
